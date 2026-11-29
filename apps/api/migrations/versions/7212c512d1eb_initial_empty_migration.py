"""initial empty migration

Revision ID: 7212c512d1eb
Revises:
Create Date: 2026-11-29 12:45:55.115013

"""

from collections.abc import Sequence

# revision identifiers, used by Alembic.
revision: str = "7212c512d1eb"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
