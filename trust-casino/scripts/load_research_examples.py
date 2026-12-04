"""Sync one real Olist row and one unlabeled IEEE-CIS row for local research demos.

This never fabricates transactions or writes to the source CSVs. It stores two
clearly labeled research snapshots for the local development user so the UI and
research-only artifact route can be tried before a host application is connected.
"""

from __future__ import annotations

import json
import os
from pathlib import Path

import httpx
import pandas as pd
from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env")


def as_json_record(frame: pd.DataFrame, *, drop: tuple[str, ...] = ()) -> dict:
    return json.loads(frame.drop(columns=list(drop), errors="ignore").to_json(orient="records"))[0]


def build_olist_record() -> dict:
    artifacts = ROOT / "ML" / "artifacts"
    schema = json.loads((artifacts / "olist_delivery" / "feature_schema.json").read_text(encoding="utf-8-sig"))
    features_path = ROOT / "ML" / "data" / "processed" / "olist_delivery_features.parquet"
    feature_frame = pd.read_parquet(features_path, columns=["order_id", *schema["feature_names"]])
    if feature_frame.empty:
        raise RuntimeError("Olist delivery feature rows are empty. Run notebook 03 first.")
    selected = feature_frame.iloc[[0]]
    order_id = str(selected.iloc[0]["order_id"])
    delivery_features = as_json_record(selected, drop=("order_id",))

    items_path = ROOT / "ML" / "data" / "raw" / "olist" / "olist_order_items_dataset.csv"
    products_path = ROOT / "ML" / "data" / "raw" / "olist" / "olist_products_dataset.csv"
    items = pd.read_csv(items_path, usecols=["order_id", "product_id", "price", "freight_value"])
    order_items = items.loc[items["order_id"].astype(str).eq(order_id)]
    if order_items.empty:
        raise RuntimeError("Could not find the selected Olist order's original item records.")
    products = pd.read_csv(products_path, usecols=["product_id", "product_category_name"])
    item = order_items.merge(products, on="product_id", how="left", validate="many_to_one").iloc[[0]]
    price_features = as_json_record(item[["product_id", "price", "freight_value", "product_category_name"]])

    return {
        "user_id": os.getenv("TRUST_CASINO_DEV_USER_ID", "local-player"),
        "transaction_id": order_id,
        "display_label": "Exemple de recherche Olist (données historiques du Brésil)",
        "provenance": "Jeu de données public Olist ; exemple historique, pas une transaction en direct",
        "research_dataset": "olist",
        "evidence": {"seller": [], "delivery": delivery_features,
                     "price": price_features, "security": {}},
    }


def build_ieee_record() -> dict:
    artifacts = ROOT / "ML" / "artifacts"
    schema = json.loads((artifacts / "ieee_cis_fraud" / "feature_schema.json").read_text(encoding="utf-8-sig"))
    features_path = ROOT / "ML" / "data" / "processed" / "ieee_cis_test_joined.parquet"
    frame = pd.read_parquet(features_path, columns=["TransactionID", *schema["feature_names"]])
    if frame.empty:
        raise RuntimeError("IEEE-CIS test feature rows are empty. Run notebook 07 first.")
    selected = frame.iloc[[0]]
    # The official test features have no labels. Do not load or infer a fraud label here.
    transaction_id = str(int(selected.iloc[0]["TransactionID"]))
    security_features = as_json_record(selected, drop=("TransactionID",))
    return {
        "user_id": os.getenv("TRUST_CASINO_DEV_USER_ID", "local-player"),
        "transaction_id": transaction_id,
        "display_label": "Exemple de recherche IEEE-CIS sans étiquette connue",
        "provenance": "Variables du jeu de test officiel IEEE-CIS ; étiquette réelle inconnue",
        "research_dataset": "ieee_cis",
        "evidence": {"seller": [], "price": {}, "delivery": {}, "security": security_features},
    }


def main() -> None:
    if os.getenv("APP_ENV", "development") != "development":
        raise RuntimeError("Research examples can only be loaded into APP_ENV=development.")
    source_key = os.getenv("TRUST_CASINO_SOURCE_API_TOKEN", "")
    if len(source_key) < 32:
        raise RuntimeError("Set TRUST_CASINO_SOURCE_API_TOKEN in the local .env first.")
    if os.getenv("TRUST_CASINO_ENABLE_DEV_AUTH", "false").lower() != "true":
        raise RuntimeError("Enable local development authentication before loading these examples.")

    base_url = os.getenv("TRUST_CASINO_FRONTEND_ORIGIN", "http://127.0.0.1:8000").rstrip("/")
    response = httpx.post(
        f"{base_url}/api/source/transactions/sync",
        headers={"X-Trust-Casino-Source-Key": source_key},
        json={"items": [build_olist_record(), build_ieee_record()]},
        timeout=60,
    )
    if response.is_error:
        raise RuntimeError(f"Research example sync failed with HTTP {response.status_code}: {response.text}")
    result = response.json()
    print(f"{result['records_received']} exemples de recherche issus des jeux de données ont été synchronisés pour le compte local.")
    print("Olist : ligne historique du marché brésilien. IEEE-CIS : ligne officielle de test sans étiquette connue.")
    print("Ces exemples servent à la démonstration ; ce ne sont pas des transactions en direct ni des décisions financières.")


if __name__ == "__main__":
    main()
