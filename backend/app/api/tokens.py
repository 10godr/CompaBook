import uuid

from fastapi import APIRouter, Depends, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session as DbSession

from app.api.deps import current_user, require_csrf_header
from app.db import get_db
from app.models import User
from app.services import tokens as service

router = APIRouter()


class CreateTokenBody(BaseModel):
    # La longitud real (1–60 sin espacios a los lados) se valida en el servicio.
    name: str = Field(max_length=200)


class SiriBody(BaseModel):
    # Vacío o largo se responde con un mensaje que Siri pueda decir, no con un 422 genérico.
    text: str | None = Field(default=None, max_length=2000)


# --- Ajustes (con sesión) -------------------------------------------------------------------


@router.post("/tokens", status_code=201, dependencies=[Depends(require_csrf_header)])
def create_token(
    body: CreateTokenBody, user: User = Depends(current_user), db: DbSession = Depends(get_db)
) -> dict[str, object]:
    """El valor del token va en esta respuesta y en ninguna otra: no se puede recuperar."""
    token, value = service.create_token(db, user, body.name)
    return {**service.token_summary(token), "token": value}


@router.get("/tokens")
def list_tokens(
    user: User = Depends(current_user), db: DbSession = Depends(get_db)
) -> dict[str, object]:
    return {"items": service.list_tokens(db, user)}


@router.delete("/tokens/{token_id}", dependencies=[Depends(require_csrf_header)])
def revoke_token(
    token_id: uuid.UUID, user: User = Depends(current_user), db: DbSession = Depends(get_db)
) -> dict[str, bool]:
    service.revoke_token(db, user, token_id)
    return {"ok": True}


# --- Atajo de Siri (con token) --------------------------------------------------------------


@router.post("/siri/concepts", status_code=201)
def siri_concept(
    body: SiriBody,
    authorization: str | None = Header(default=None),
    db: DbSession = Depends(get_db),
) -> JSONResponse:
    """Crea un concepto desde el atajo. Sin cabecera CSRF: no usa cookie, usa `Bearer`.

    Siempre responde `{ message }`, también en los errores, porque el atajo lo lee en voz alta.
    """
    try:
        token, user = service.authenticate_bearer(db, authorization)
        message = service.capture_from_siri(db, token, user, body.text)
    except service.SiriError as error:
        content = {
            "message": error.message,
            "error": {"code": error.code, "message": error.message, **error.extra},
        }
        return JSONResponse(status_code=error.status_code, content=content)
    return JSONResponse(status_code=201, content={"message": message})
