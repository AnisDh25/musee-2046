"""User-scoped read-only views over host records synchronized to Casino."""

from sqlalchemy.orm import Session

from backend.app.models import CasinoSourceTransaction
from backend.app.services.transactions import TransactionSummary


class SyncedTransactionProvider:
    configured = True

    def __init__(self, db: Session):
        self.db = db

    @staticmethod
    def _summary(row: CasinoSourceTransaction) -> TransactionSummary:
        return TransactionSummary(
            transaction_id=row.transaction_id,
            display_label=row.display_label,
            evidence=row.evidence,
            provenance=row.provenance,
            research_dataset=row.research_dataset,
        )

    def list_visible(self, user_id: str) -> list[TransactionSummary]:
        rows = self.db.query(CasinoSourceTransaction).filter_by(
            owner_user_id=user_id).order_by(CasinoSourceTransaction.synced_at.desc()).all()
        return [self._summary(row) for row in rows]

    def get_visible(self, user_id: str, transaction_id: str) -> TransactionSummary | None:
        row = self.db.query(CasinoSourceTransaction).filter_by(
            owner_user_id=user_id, transaction_id=transaction_id).one_or_none()
        return self._summary(row) if row else None
