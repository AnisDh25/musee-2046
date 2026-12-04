"""Adapter to the host application's existing evidence-grounded Dealer service."""

from __future__ import annotations

import os

import httpx
from fastapi import HTTPException

from backend.app.services.dealer import DealerAnswer
from backend.app.integrations.host_transactions import _validate_base_url


class HostDealerProvider:
    """Forwards only user text and this investigation's structured evidence."""

    def __init__(self, *, base_url: str, service_token: str,
                 answer_path: str = "/api/trust-casino/dealer/answer", timeout_seconds: float = 30.0):
        if not service_token:
            raise ValueError("Host API service token is required.")
        self.base_url = _validate_base_url(base_url)
        self.service_token = service_token
        self.answer_path = "/" + answer_path.strip("/")
        self.timeout_seconds = timeout_seconds
        self.configured = True

    def answer(self, *, message: str, evidence: list[dict]) -> DealerAnswer:
        try:
            response = httpx.post(
                f"{self.base_url}{self.answer_path}",
                json={"message": message, "evidence": evidence,
                      "policy": "Use only supplied evidence. State uncertainty and missing evidence. Never approve or authorize a transaction."},
                headers={"Authorization": f"Bearer {self.service_token}",
                         "Accept": "application/json"},
                timeout=self.timeout_seconds,
                follow_redirects=False,
            )
            if not 200 <= response.status_code < 300:
                raise HTTPException(status_code=503, detail={
                    "status": "MODEL_UNAVAILABLE",
                    "message": "The host Dealer service is temporarily unavailable.",
                })
            payload = response.json()
        except (httpx.HTTPError, ValueError) as exc:
            raise HTTPException(status_code=503, detail={
                "status": "MODEL_UNAVAILABLE",
                "message": "The host Dealer service is temporarily unavailable.",
            }) from exc
        answer_text = payload.get("text") if isinstance(payload, dict) else None
        provider = payload.get("provider") if isinstance(payload, dict) else None
        references = payload.get("evidence_references", []) if isinstance(payload, dict) else None
        model = payload.get("model") if isinstance(payload, dict) else None
        if (not isinstance(answer_text, str) or not answer_text.strip()
                or not isinstance(provider, str) or not provider
                or not isinstance(references, list)
                or any(not isinstance(reference, int) or isinstance(reference, bool) for reference in references)
                or (model is not None and not isinstance(model, str))):
            raise HTTPException(status_code=502, detail={
                "status": "PREDICTION_FAILED",
                "message": "The host Dealer service returned an invalid response.",
            })
        return DealerAnswer(text=answer_text, evidence_references=references,
                            provider=provider, model=model)


def create_provider() -> HostDealerProvider:
    """Factory referenced with TRUST_CASINO_DEALER_PROVIDER."""
    return HostDealerProvider(
        base_url=os.environ["TRUST_CASINO_HOST_API_BASE_URL"],
        service_token=os.environ["TRUST_CASINO_HOST_API_TOKEN"],
        answer_path=os.getenv("TRUST_CASINO_HOST_DEALER_PATH",
                              "/api/trust-casino/dealer/answer"),
    )
