"""Optional evidence-grounded Dealer provider adapter."""

from dataclasses import dataclass
import importlib


@dataclass(frozen=True)
class DealerAnswer:
    text: str
    evidence_references: list[int]
    provider: str
    model: str | None = None


class UnconfiguredDealerProvider:
    configured = False

    def answer(self, *, message: str, evidence: list[dict]) -> DealerAnswer:
        raise RuntimeError("No evidence-grounded Dealer provider is configured.")


def load_dealer_provider(spec: str):
    if not spec:
        return UnconfiguredDealerProvider()
    try:
        module_name, factory_name = spec.split(":", 1)
        provider = getattr(importlib.import_module(module_name), factory_name)()
        if not getattr(provider, "configured", False) or not callable(getattr(provider, "answer", None)):
            raise ValueError("Dealer provider must declare configured=True and implement answer().")
        return provider
    except Exception as exc:
        raise RuntimeError("Configured Dealer provider could not be loaded.") from exc
