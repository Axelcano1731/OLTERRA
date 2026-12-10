"""Los perfiles de línea y de servicio con que se dan de alta las ONU de cada OLT (HSGQ, BCD).

Revision ID: 0017
Revises: 0016
Create Date: 2026-12-05

En estas marcas el alta pide los perfiles de la OLT, y cada OLT usa casi siempre los mismos (la
BCD de Tocaima: línea 10 y servicio 11). Se guardan los de la última alta y se pueden fijar en
Editar OLT; el formulario de alta los propone.
"""

from __future__ import annotations

from alembic import op

revision = "0017"
down_revision = "0016"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        "ALTER TABLE olts ADD COLUMN default_line_profile integer"
        " CHECK (default_line_profile BETWEEN 0 AND 32767)"
    )
    op.execute(
        "ALTER TABLE olts ADD COLUMN default_srv_profile integer"
        " CHECK (default_srv_profile BETWEEN 0 AND 32767)"
    )


def downgrade() -> None:
    op.execute("ALTER TABLE olts DROP COLUMN IF EXISTS default_srv_profile")
    op.execute("ALTER TABLE olts DROP COLUMN IF EXISTS default_line_profile")
