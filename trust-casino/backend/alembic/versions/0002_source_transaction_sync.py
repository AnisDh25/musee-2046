"""Add the protected host transaction snapshot inbox."""

from alembic import op
from sqlalchemy import DateTime, Index, Integer, JSON, String, UniqueConstraint, inspect
from sqlalchemy.schema import Column

revision = "0002_source_transaction_sync"
down_revision = "0001_casino_schema"
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    if inspect(bind).has_table("casino_source_transactions"):
        return
    op.create_table(
        "casino_source_transactions",
        Column("id", Integer, primary_key=True),
        Column("owner_user_id", String(160), nullable=False),
        Column("transaction_id", String(200), nullable=False),
        Column("display_label", String(240), nullable=False),
        Column("evidence", JSON, nullable=False),
        Column("provenance", String(300), nullable=False),
        Column("synced_at", DateTime(timezone=True), nullable=False),
        UniqueConstraint("owner_user_id", "transaction_id", name="uq_casino_source_owner_transaction"),
    )
    op.create_index("ix_casino_source_owner_synced", "casino_source_transactions",
                    ["owner_user_id", "synced_at"])


def downgrade():
    bind = op.get_bind()
    if inspect(bind).has_table("casino_source_transactions"):
        op.drop_index("ix_casino_source_owner_synced", table_name="casino_source_transactions")
        op.drop_table("casino_source_transactions")
