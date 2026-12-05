import uuid
from datetime import datetime

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session as DbSession

from app.models import ApiToken, User


class ApiTokenRepository:
    """Tokens personales de UN usuario.

    Recibe siempre el `user_id` de la sesión autenticada; un token ajeno se comporta como si no
    existiera (404).
    """

    def __init__(self, db: DbSession, user_id: uuid.UUID) -> None:
        self.db = db
        self.user_id = user_id

    def create(self, name: str, token_hash: str, now: datetime) -> ApiToken:
        token = ApiToken(user_id=self.user_id, name=name, token_hash=token_hash, created_at=now)
        self.db.add(token)
        self.db.flush()
        return token

    def list_active(self) -> list[ApiToken]:
        query = (
            select(ApiToken)
            .where(ApiToken.user_id == self.user_id, ApiToken.revoked_at.is_(None))
            .order_by(ApiToken.created_at.desc())
        )
        return list(self.db.scalars(query))

    def count_active(self) -> int:
        return self.db.scalar(
            select(func.count()).where(
                ApiToken.user_id == self.user_id, ApiToken.revoked_at.is_(None)
            )
        )

    def revoke(self, token_id: uuid.UUID, now: datetime) -> bool:
        """Revoca un token propio y vigente. False si no existe, es ajeno o ya estaba revocado."""
        result = self.db.execute(
            update(ApiToken)
            .where(
                ApiToken.id == token_id,
                ApiToken.user_id == self.user_id,
                ApiToken.revoked_at.is_(None),
            )
            .values(revoked_at=now)
        )
        return result.rowcount == 1

    def revoke_all(self, now: datetime) -> int:
        result = self.db.execute(
            update(ApiToken)
            .where(ApiToken.user_id == self.user_id, ApiToken.revoked_at.is_(None))
            .values(revoked_at=now)
        )
        return result.rowcount


# --- Búsqueda por token: se usa ANTES de saber quién es el usuario ---------------------------
# El token es la credencial; por eso no recibe `user_id`. Solo la usa la autenticación Bearer.


def find_active_by_token_hash(db: DbSession, token_hash: str) -> tuple[ApiToken, User] | None:
    """El token vigente de un usuario verificado y no suspendido, o None."""
    row = db.execute(
        select(ApiToken, User)
        .join(User, User.id == ApiToken.user_id)
        .where(
            ApiToken.token_hash == token_hash,
            ApiToken.revoked_at.is_(None),
            User.disabled_at.is_(None),
            User.email_verified_at.is_not(None),
        )
    ).first()
    return (row[0], row[1]) if row else None
