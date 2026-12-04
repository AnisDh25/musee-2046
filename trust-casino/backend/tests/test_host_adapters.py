import unittest
from unittest.mock import patch

import httpx
from fastapi import HTTPException

from backend.app.integrations.host_dealer import HostDealerProvider
from backend.app.integrations.host_transactions import HostTransactionProvider


class HostAdapterTests(unittest.TestCase):
    def setUp(self):
        self.transaction_provider = HostTransactionProvider(
            base_url="https://casino-host.example",
            service_token="test-server-token",
        )

    @patch("backend.app.integrations.host_transactions.httpx.get")
    def test_transaction_list_maps_real_host_records_and_scopes_by_user(self, get):
        get.return_value = httpx.Response(200, json={"items": [{
            "transaction_id": "host-tx-12",
            "display_label": "Order 12",
            "provenance": "host database record",
            "evidence": {"seller": [{"source": "seller_profile", "value": "verified"}]},
        }]})
        items = self.transaction_provider.list_visible("player-5")
        self.assertEqual(items[0].transaction_id, "host-tx-12")
        self.assertEqual(items[0].evidence["seller"][0]["value"], "verified")
        self.assertEqual(get.call_args.kwargs["params"], {"user_id": "player-5"})
        self.assertEqual(get.call_args.kwargs["headers"]["Authorization"], "Bearer test-server-token")

    @patch("backend.app.integrations.host_transactions.httpx.get")
    def test_transaction_detail_404_means_not_visible_or_missing(self, get):
        get.return_value = httpx.Response(404)
        self.assertIsNone(self.transaction_provider.get_visible("player-5", "tx/unsafe"))
        self.assertIn("tx%2Funsafe", get.call_args.args[0])

    def test_rejects_non_tls_remote_host(self):
        with self.assertRaises(ValueError):
            HostTransactionProvider(base_url="http://casino-host.example", service_token="x")

    @patch("backend.app.integrations.host_dealer.httpx.post")
    def test_dealer_forwards_only_structured_context_and_maps_references(self, post):
        post.return_value = httpx.Response(200, json={
            "text": "The seller history source is unavailable.",
            "provider": "host-agent",
            "model": "dealer-v1",
            "evidence_references": [21],
        })
        provider = HostDealerProvider(base_url="https://casino-host.example", service_token="test-server-token")
        result = provider.answer(message="What is missing?", evidence=[{"card_id": 21, "risk_level": "UNKNOWN"}])
        self.assertEqual(result.evidence_references, [21])
        self.assertIn("Never approve", post.call_args.kwargs["json"]["policy"])
        self.assertEqual(post.call_args.kwargs["json"]["evidence"][0]["card_id"], 21)

    @patch("backend.app.integrations.host_dealer.httpx.post")
    def test_dealer_maps_provider_failures_to_unavailable(self, post):
        post.return_value = httpx.Response(503)
        provider = HostDealerProvider(base_url="https://casino-host.example", service_token="test-server-token")
        with self.assertRaises(HTTPException) as error:
            provider.answer(message="Explain", evidence=[])
        self.assertEqual(error.exception.status_code, 503)
        self.assertEqual(error.exception.detail["status"], "MODEL_UNAVAILABLE")


if __name__ == "__main__":
    unittest.main()
