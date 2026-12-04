from fastapi.testclient import TestClient
from dataclasses import replace
import json
from pathlib import Path
from unittest.mock import patch
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
import pandas as pd

from backend.app.core.config import settings
from backend.app.db.base import Base
from backend.app.db.session import get_db
from backend.app.main import app


def test_api_auth_dashboard_and_fail_closed_transaction_source():
    with TestClient(app) as client:
        unauthenticated = client.get("/api/player/dashboard")
        assert unauthenticated.status_code == 401

        token_response = client.post("/api/auth/dev-token")
        assert token_response.status_code == 200
        token = token_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        dashboard = client.get("/api/player/dashboard", headers=headers)
        assert dashboard.status_code == 200
        assert dashboard.json()["trust_chips"] >= 0

        transactions = client.get("/api/transactions", headers=headers)
        assert transactions.status_code == 200
        assert transactions.json()["items"] == []
        assert transactions.json()["status"] in {"FEATURE_MAPPING_UNAVAILABLE", "MODEL_READY"}

        investigation = client.post("/api/investigations", headers=headers,
                                    json={"transaction_id": "not-a-real-transaction"})
        assert investigation.status_code in {404, 503}


def test_source_sync_is_protected_user_scoped_and_creates_evidence_cards():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    test_factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    def override_get_db():
        db = test_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    configured_settings = replace(settings, source_api_token="unit-test-source-key")
    project_root = Path(__file__).resolve().parents[2]
    delivery_schema = json.loads((project_root / "ML/artifacts/olist_delivery/feature_schema.json").read_text(encoding="utf-8-sig"))
    delivery_frame = pd.read_parquet(project_root / "ML/data/processed/olist_delivery_features.parquet",
                                     columns=["order_id", *delivery_schema["feature_names"]])
    delivery_record = json.loads(delivery_frame.iloc[[0]].drop(columns="order_id").to_json(orient="records"))[0]
    item_rows = pd.read_csv(project_root / "ML/data/raw/olist/olist_order_items_dataset.csv",
                            usecols=["order_id", "product_id", "price", "freight_value"], nrows=2000)
    product_rows = pd.read_csv(project_root / "ML/data/raw/olist/olist_products_dataset.csv",
                               usecols=["product_id", "product_category_name"])
    price_rows = item_rows.merge(product_rows, on="product_id", how="left", validate="many_to_one")
    price_row = price_rows.dropna(subset=["price", "freight_value"]).loc[lambda rows: rows.price > 0].iloc[0]
    price_record = json.loads(pd.DataFrame([price_row.to_dict()]).to_json(orient="records"))[0]
    fraud_schema = json.loads((project_root / "ML/artifacts/ieee_cis_fraud/feature_schema.json").read_text(encoding="utf-8-sig"))
    fraud_frame = pd.read_parquet(project_root / "ML/data/processed/ieee_cis_test_joined.parquet",
                                  columns=["TransactionID", *fraud_schema["feature_names"]])
    fraud_record = json.loads(fraud_frame.iloc[[0]].drop(columns="TransactionID").to_json(orient="records"))[0]
    try:
        with patch("backend.app.api.routes.settings", configured_settings):
            with TestClient(app) as client:
                token = client.post("/api/auth/dev-token").json()["access_token"]
                user_headers = {"Authorization": f"Bearer {token}"}
                payload = {"items": [{
                    "user_id": settings.dev_user_id,
                    "transaction_id": str(delivery_frame.iloc[0]["order_id"]),
                    "display_label": "Olist research order",
                    "provenance": "Olist historical research dataset",
                    "research_dataset": "olist",
                    "evidence": {"seller": [{"source": "seller profile", "value": "source row"}],
                                 "delivery": delivery_record, "price": price_record, "security": {}},
                }, {
                    "user_id": settings.dev_user_id,
                    "transaction_id": str(int(fraud_frame.iloc[0]["TransactionID"])),
                    "display_label": "IEEE-CIS unlabeled research row",
                    "provenance": "IEEE-CIS official test feature sample; label unavailable",
                    "research_dataset": "ieee_cis",
                    "evidence": {"security": fraud_record},
                }]}
                denied = client.post("/api/source/transactions/sync", json=payload)
                assert denied.status_code == 401
                synced = client.post("/api/source/transactions/sync", json=payload,
                    headers={"X-Trust-Casino-Source-Key": "unit-test-source-key"})
                assert synced.status_code == 200
                assert synced.json()["created"] == 2
                visible_ids = {item["transaction_id"] for item in client.get("/api/transactions", headers=user_headers).json()["items"]}
                assert str(delivery_frame.iloc[0]["order_id"]) in visible_ids
                assert str(int(fraud_frame.iloc[0]["TransactionID"])) in visible_ids

                investigation = client.post("/api/investigations", headers=user_headers,
                    json={"transaction_id": str(delivery_frame.iloc[0]["order_id"])})
                assert investigation.status_code == 201
                case_id = investigation.json()["id"]
                cards = client.get(f"/api/investigations/{case_id}/cards", headers=user_headers).json()
                seller = next(card for card in cards if card["card_type"] == "SELLER")
                assert seller["risk_level"] == "UNKNOWN"
                assert seller["evidence"][0]["value"] == "source row"
                analysis = client.post(f"/api/investigations/{case_id}/analysis", headers=user_headers)
                assert analysis.status_code == 200
                assert analysis.json()["research_only"] is True
                assert analysis.json()["decision_effect"] == "none"
                assert analysis.json()["status"] == "MODEL_READY"
                scored_models = {item["model_name"] for item in analysis.json()["results"]
                                 if item["status"] == "MODEL_READY"}
                assert scored_models == {"olist_delivery", "olist_price_anomaly"}
                refreshed = client.get(f"/api/investigations/{case_id}/cards", headers=user_headers).json()
                assert all(card["risk_level"] == "UNKNOWN" for card in refreshed)
                assert all(card["score_value"] is not None for card in refreshed if card["card_type"] in {"DELIVERY", "PRICE"})

                fraud_investigation = client.post("/api/investigations", headers=user_headers,
                    json={"transaction_id": str(int(fraud_frame.iloc[0]["TransactionID"]))})
                assert fraud_investigation.status_code == 201
                fraud_case_id = fraud_investigation.json()["id"]
                fraud_analysis = client.post(f"/api/investigations/{fraud_case_id}/analysis", headers=user_headers)
                ready = {item["model_name"] for item in fraud_analysis.json()["results"]
                         if item["status"] == "MODEL_READY"}
                assert ready == {"ieee_cis_fraud"}
                fraud_cards = client.get(f"/api/investigations/{fraud_case_id}/cards", headers=user_headers).json()
                security = next(card for card in fraud_cards if card["card_type"] == "SECURITY")
                assert security["score_value"] is not None
                assert security["risk_level"] == "UNKNOWN"
    finally:
        app.dependency_overrides.pop(get_db, None)
        engine.dispose()

