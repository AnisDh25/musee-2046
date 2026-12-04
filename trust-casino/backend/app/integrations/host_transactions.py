"""Read-only HTTP adapter for a host application's authorized transaction API.

Expected list response: {"items": [{"transaction_id", "display_label",
"provenance", "evidence": {"seller": [], "price": [], "delivery": [],
"security": []}}]}. The host API must enforce that user_id can see each result.
"""

from __future__ import annotations

import os
from urllib.parse import quote, urlparse

import httpx
from fastapi import HTTPException

from backend.app.services.transactions import TransactionSummary


def _validate_base_url(base_url: str) -> str:
    parsed = urlparse(base_url)
    local_http = parsed.scheme == "http" and parsed.hostname in {"localhost", "127.0.0.1", "::1"}
    if parsed.scheme != "https" and not local_http:
        raise ValueError("Host API base URL must use HTTPS (HTTP is allowed only for localhost).")
    if not parsed.netloc:
        raise ValueError("Host API base URL is invalid.")
    return base_url.rstrip("/")


class HostTransactionProvider:
    """Calls only GET endpoints; the host remains the owner of transaction data."""

    def __init__(self, *, base_url: str, service_token: str,
                 transactions_path: str = "/api/trust-casino/transactions",
                 timeout_seconds: float = 8.0):
        if not service_token:
            raise ValueError("Host API service token is required.")
        self.base_url = _validate_base_url(base_url)
        self.service_token = service_token
        self.transactions_path = "/" + transactions_path.strip("/")
        self.timeout_seconds = timeout_seconds
        self.configured = True

    def _get(self, path: str, user_id: str) -> httpx.Response:
        try:
            response = httpx.get(
                f"{self.base_url}{path}",
                params={"user_id": user_id},
                headers={"Authorization": f"Bearer {self.service_token}",
                         "Accept": "application/json"},
                timeout=self.timeout_seconds,
                follow_redirects=False,
            )
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=503, detail={
                "status": "FEATURE_MAPPING_UNAVAILABLE",
                "message": "The host transaction service is temporarily unavailable.",
            }) from exc
        return response

    @staticmethod
    def _summary(item: object) -> TransactionSummary:
        if not isinstance(item, dict):
            raise HTTPException(status_code=502, detail={
                "status": "FEATURE_MAPPING_UNAVAILABLE",
                "message": "The host transaction service returned an invalid transaction record.",
            })
        transaction_id = item.get("transaction_id")
        display_label = item.get("display_label")
        provenance = item.get("provenance")
        evidence = item.get("evidence", {})
        if (not isinstance(transaction_id, str) or not transaction_id or len(transaction_id) > 200
                or not isinstance(display_label, str) or not isinstance(provenance, str)
                or not isinstance(evidence, dict)):
            raise HTTPException(status_code=502, detail={
                "status": "FEATURE_MAPPING_UNAVAILABLE",
                "message": "The host transaction service returned a record outside the documented contract.",
            })
        research_dataset = item.get("research_dataset")
        if research_dataset not in (None, "olist", "ieee_cis"):
            raise HTTPException(status_code=502, detail="Unsupported research_dataset marker.")
        return TransactionSummary(transaction_id=transaction_id, display_label=display_label,
                                  evidence=evidence, provenance=provenance,
                                  research_dataset=research_dataset)

    def list_visible(self, user_id: str) -> list[TransactionSummary]:
        response = self._get(self.transactions_path, user_id)
        if response.status_code != 200:
            raise HTTPException(status_code=503, detail={
                "status": "FEATURE_MAPPING_UNAVAILABLE",
                "message": "The host transaction service did not return available transactions.",
            })
        try:
            payload = response.json()
        except ValueError as exc:
            raise HTTPException(status_code=502, detail="Invalid host transaction response.") from exc
        items = payload.get("items") if isinstance(payload, dict) else None
        if not isinstance(items, list):
            raise HTTPException(status_code=502, detail="Host transaction response must include an items list.")
        return [self._summary(item) for item in items]

    def get_visible(self, user_id: str, transaction_id: str) -> TransactionSummary | None:
        path = f"{self.transactions_path}/{quote(transaction_id, safe='')}"
        response = self._get(path, user_id)
        if response.status_code == 404:
            return None
        if response.status_code != 200:
            raise HTTPException(status_code=503, detail={
                "status": "FEATURE_MAPPING_UNAVAILABLE",
                "message": "The host transaction service could not verify this transaction.",
            })
        try:
            return self._summary(response.json())
        except ValueError as exc:
            raise HTTPException(status_code=502, detail="Invalid host transaction response.") from exc


def create_provider() -> HostTransactionProvider:
    """Factory referenced with TRUST_CASINO_TRANSACTION_PROVIDER."""
    return HostTransactionProvider(
        base_url=os.environ["TRUST_CASINO_HOST_API_BASE_URL"],
        service_token=os.environ["TRUST_CASINO_HOST_API_TOKEN"],
        transactions_path=os.getenv("TRUST_CASINO_HOST_TRANSACTIONS_PATH",
                                    "/api/trust-casino/transactions"),
    )
