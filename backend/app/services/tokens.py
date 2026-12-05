"""Tokens personales y captura por Siri (diseno-tecnico.md §2.4, §7 «Siri»; contexto.md §5.4)."""

import uuid
from datetime import datetime, timedelta

from sqlalchemy.orm import Session as DbSession

from app import security
from app.errors import ApiError
from app.models import ApiToken, User
from app.repositories import ApiTokenRepository
from app.repositories.api_tokens import find_active_by_token_hash
from app.services import accounts, concepts

NAME_MAX = 60
MAX_ACTIVE_TOKENS = 5  # por usuario: un token por dispositivo o atajo sobra
SIRI_LIMIT = 30  # conceptos por hora y token
SIRI_WINDOW = timedelta(hours=1)
BUCKET_SIRI = "siri"
TITLE_IN_MESSAGE_MAX = 80

# Lo que dice Siri. Va en el idioma de la cuenta (users.language); el de un token no válido
# no se conoce, así que va en los dos.
MESSAGES = {
    "es": {
        "created": "Listo: «{title}» ya está en tu Cuaderno.",
        "empty": "No te entendí. Dime el concepto otra vez.",
        "too_long": "Es demasiado largo. Di solo el concepto.",
        "daily_limit_reached": "Has llegado al límite de hoy; vuelve mañana.",
        "rate_limited": "Demasiados conceptos seguidos. Prueba dentro de un rato.",
    },
    "en": {
        "created": "Done: “{title}” is in your Notebook.",
        "empty": "I didn't catch that. Say the concept again.",
        "too_long": "That's too long. Just say the concept.",
        "daily_limit_reached": "You've reached today's limit; come back tomorrow.",
        "rate_limited": "Too many concepts in a row. Try again in a while.",
    },
}
INVALID_TOKEN_MESSAGE = (
    "Token no válido o revocado: crea uno nuevo en Ajustes de CompaBook. "
    "/ Invalid or revoked token: create a new one in CompaBook Settings."
)


class SiriError(Exception):
    """Error con el texto que dirá Siri (en el idioma de la cuenta)."""

    def __init__(self, status_code: int, code: str, message: str, **extra: object) -> None:
        super().__init__(code)
        self.status_code = status_code
        self.code = code
        self.message = message
        self.extra = extra


def _text(user: User, key: str, **values: object) -> str:
    return MESSAGES.get(user.language, MESSAGES["es"])[key].format(**values)


# --- Gestión desde Ajustes (con sesión) -----------------------------------------------------


def token_summary(token: ApiToken) -> dict[str, object]:
    """Lo que se puede ver de un token: nunca su valor ni su hash."""
    return {
        "id": token.id,
        "name": token.name,
        "created_at": token.created_at,
        "last_used_at": token.last_used_at,
    }


def create_token(
    db: DbSession, user: User, name: str, now: datetime | None = None
) -> tuple[ApiToken, str]:
    """Crea un token y devuelve también su valor: es la única vez que se puede ver."""
    now = now or accounts.utcnow()
    name = name.strip()
    if not 1 <= len(name) <= NAME_MAX:
        raise ApiError(
            422,
            "validation_error",
            "Datos no válidos",
            fields=[{"field": "name", "type": "string_length"}],
        )
    repository = ApiTokenRepository(db, user.id)
    if repository.count_active() >= MAX_ACTIVE_TOKENS:
        raise ApiError(409, "too_many_tokens", "Ya tienes el máximo de tokens; revoca alguno")
    value, token_hash = security.new_api_token()
    token = repository.create(name, token_hash, now)
    db.commit()
    return token, value


def list_tokens(db: DbSession, user: User) -> list[dict[str, object]]:
    return [token_summary(token) for token in ApiTokenRepository(db, user.id).list_active()]


def revoke_token(
    db: DbSession, user: User, token_id: uuid.UUID, now: datetime | None = None
) -> None:
    if not ApiTokenRepository(db, user.id).revoke(token_id, now or accounts.utcnow()):
        raise ApiError(404, "not_found", "No existe")
    db.commit()


# --- Uso del token (Siri) -------------------------------------------------------------------


def authenticate_bearer(db: DbSession, authorization: str | None) -> tuple[ApiToken, User]:
    """Token y usuario de `Authorization: Bearer <token>`. 401 si falta, no existe o se revocó.

    Una cuenta suspendida o sin verificar deja de valer al instante: se mira en cada petición.
    """
    scheme, _, value = (authorization or "").partition(" ")
    value = value.strip()
    found = (
        find_active_by_token_hash(db, security.hash_token(value))
        if scheme.lower() == "bearer" and value
        else None
    )
    if found is None:
        raise SiriError(401, "unauthorized", INVALID_TOKEN_MESSAGE)
    return found


def capture_from_siri(
    db: DbSession, token: ApiToken, user: User, text: str | None, now: datetime | None = None
) -> str:
    """Guarda el concepto dictado y devuelve lo que dirá Siri.

    La ficha no se espera: la genera el reloj (`/internal/jobs`) en el minuto siguiente.
    """
    now = now or accounts.utcnow()
    title = (text or "").strip()
    if not title:
        raise SiriError(422, "validation_error", _text(user, "empty"))
    if len(title) > concepts.title_max():
        raise SiriError(422, "validation_error", _text(user, "too_long"))

    try:
        accounts.enforce_rate_limit(db, BUCKET_SIRI, str(token.id), SIRI_LIMIT, SIRI_WINDOW, now)
    except ApiError as error:
        raise SiriError(429, error.code, _text(user, "rate_limited"), **error.extra) from error

    token.last_used_at = now
    try:
        concept = concepts.create_concept(db, user, title, now, source="siri")
    except ApiError as error:
        if error.code == "daily_limit_reached":
            raise SiriError(429, error.code, _text(user, "daily_limit_reached")) from error
        raise
    shown = concept.title
    if len(shown) > TITLE_IN_MESSAGE_MAX:
        shown = shown[: TITLE_IN_MESSAGE_MAX - 1] + "…"
    return _text(user, "created", title=shown)
