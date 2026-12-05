"""Tokens personales (atajo de Siri y, más adelante, el MCP).

Revision ID: 0006
Revises: 0005
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "0006"
down_revision = "0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "api_tokens",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            server_default=sa.func.gen_random_uuid(),
            primary_key=True,
        ),
        sa.Column(
            "user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        # Para reconocerlo en Ajustes: «iPhone de Ana».
        sa.Column("name", sa.Text(), nullable=False),
        # Solo el hash SHA-256: el token se muestra una vez y no se puede recuperar.
        sa.Column("token_hash", sa.Text(), nullable=False),
        sa.Column("last_used_at", sa.DateTime(timezone=True), nullable=True),
        # Revocado: deja de valer al instante. La fila se conserva para el historial.
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.UniqueConstraint("token_hash", name="api_tokens_token_hash_key"),
        sa.CheckConstraint("char_length(name) between 1 and 60", name="api_tokens_name_check"),
    )
    op.create_index("ix_api_tokens_user_id", "api_tokens", ["user_id"])

    # Sin políticas: nada es accesible salvo desde el backend, que se conecta como propietario.
    op.execute("alter table api_tokens enable row level security")


def downgrade() -> None:
    op.drop_table("api_tokens")
