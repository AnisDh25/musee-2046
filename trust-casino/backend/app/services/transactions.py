"""Read-only boundary to the host application's transaction repository."""

from dataclasses import dataclass
import importlib
from typing import Protocol


@dataclass(frozen=True)
class TransactionSummary:
    transaction_id: str
    display_label: str
    evidence: dict
    provenance: str
    research_dataset: str | None = None


class TransactionProvider(Protocol):
    def list_visible(self, user_id: str) -> list[TransactionSummary]: ...
    def get_visible(self, user_id: str, transaction_id: str) -> TransactionSummary | None: ...


class UnconfiguredTransactionProvider:
    """Fail closed until an adapter to the actual host transaction model is added."""

    configured = False

    def list_visible(self, user_id: str) -> list[TransactionSummary]:
        return []

    def get_visible(self, user_id: str, transaction_id: str) -> TransactionSummary | None:
        return None


def load_transaction_provider(spec: str) -> TransactionProvider:
    """Load an explicitly configured read-only host adapter, or fail closed."""
    if not spec:
        return UnconfiguredTransactionProvider()
    try:
        module_name, factory_name = spec.split(":", 1)
        factory = getattr(importlib.import_module(module_name), factory_name)
        provider = factory()
        if not getattr(provider, "configured", False):
            raise ValueError("Transaction adapter must declare configured=True.")
        if not callable(getattr(provider, "list_visible", None)) or not callable(getattr(provider, "get_visible", None)):
            raise TypeError("Transaction adapter is missing read-only visibility methods.")
        return provider
    except Exception as exc:
        raise RuntimeError("Configured transaction provider could not be loaded.") from exc
