"""Tag explicitly dataset-shaped research records for safe model routing."""

from alembic import op
from sqlalchemy import String, inspect
from sqlalchemy.schema import Column

revision = "0003_research_dataset_marker"
down_revision = "0002_source_transaction_sync"
branch_labels = None
depends_on = None


def upgrade():
    columns = {column["name"] for column in inspect(op.get_bind()).get_columns("casino_source_transactions")}
    if "research_dataset" not in columns:
        op.add_column("casino_source_transactions", Column("research_dataset", String(24), nullable=True))


def downgrade():
    columns = {column["name"] for column in inspect(op.get_bind()).get_columns("casino_source_transactions")}
    if "research_dataset" in columns:
        op.drop_column("casino_source_transactions", "research_dataset")
