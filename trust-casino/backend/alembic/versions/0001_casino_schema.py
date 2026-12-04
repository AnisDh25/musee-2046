"""Initial casino-only schema. Existing user and transaction tables are external."""

from alembic import op
from backend.app.db.base import Base
from backend.app import models  # register model metadata

revision = "0001_casino_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    Base.metadata.create_all(bind=op.get_bind(), checkfirst=True)


def downgrade():
    Base.metadata.drop_all(bind=op.get_bind(), checkfirst=True)
