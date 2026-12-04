import json
from pathlib import Path
import unittest

import numpy as np
import pandas as pd

from ML.src.delivery_model import DeliveryModelService
from ML.src.fraud_model import FraudModelService
from ML.src.price_anomaly import PriceAnomalyService
from ML.src.schemas import InferenceStatus


ROOT = Path(__file__).resolve().parents[2]
ARTIFACTS = ROOT / "ML" / "artifacts"
PROCESSED = ROOT / "ML" / "data" / "processed"


class ArtifactServiceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not (ARTIFACTS / "manifest.json").is_file():
            raise unittest.SkipTest("Local model artifacts are unavailable; run notebook 10 first.")

    def test_delivery_artifact_scores_research_row_and_blocks_live_mapping(self):
        schema = json.loads((ARTIFACTS / "olist_delivery" / "feature_schema.json").read_text(encoding="utf-8-sig"))
        path = PROCESSED / "olist_delivery_features.parquet"
        if not path.is_file():
            self.skipTest("Processed delivery features are unavailable; run notebook 03 first.")
        row = pd.read_parquet(path, columns=schema["feature_names"]).iloc[0].to_dict()
        service = DeliveryModelService(ARTIFACTS)
        result = service.predict_research(row)
        self.assertEqual(result.status, InferenceStatus.MODEL_READY)
        self.assertTrue(np.isfinite(result.score))
        self.assertEqual(service.predict_application({}).status, InferenceStatus.FEATURE_MAPPING_UNAVAILABLE)

    def test_fraud_artifact_uses_unlabeled_test_features_and_blocks_live_mapping(self):
        schema = json.loads((ARTIFACTS / "ieee_cis_fraud" / "feature_schema.json").read_text(encoding="utf-8-sig"))
        path = PROCESSED / "ieee_cis_test_joined.parquet"
        if not path.is_file():
            self.skipTest("Unlabeled processed IEEE-CIS test data is unavailable; run notebook 07 first.")
        row = pd.read_parquet(path, columns=["TransactionID", *schema["feature_names"]]).iloc[0]
        self.assertNotIn("isFraud", row.index)
        service = FraudModelService(ARTIFACTS)
        result = service.predict_research(row[schema["feature_names"]].to_dict())
        self.assertEqual(result.status, InferenceStatus.MODEL_READY)
        self.assertTrue(np.isfinite(result.score))
        self.assertEqual(service.predict_application({}).status, InferenceStatus.FEATURE_MAPPING_UNAVAILABLE)

    def test_price_artifact_returns_anomaly_score_not_probability(self):
        items_path = ROOT / "ML" / "data" / "raw" / "olist" / "olist_order_items_dataset.csv"
        products_path = ROOT / "ML" / "data" / "raw" / "olist" / "olist_products_dataset.csv"
        if not items_path.is_file() or not products_path.is_file():
            self.skipTest("Local Olist source CSVs are unavailable.")
        items = pd.read_csv(items_path, usecols=["product_id", "price", "freight_value"], nrows=1000)
        products = pd.read_csv(products_path, usecols=["product_id", "product_category_name"])
        sample = items.merge(products, on="product_id", how="left", validate="many_to_one")
        sample = sample.dropna(subset=["price", "freight_value"]).loc[lambda frame: frame.price > 0]
        self.assertFalse(sample.empty)
        row = sample.iloc[0].to_dict()
        service = PriceAnomalyService(ARTIFACTS)
        result = service.predict_research(row)
        self.assertEqual(result.status, InferenceStatus.MODEL_READY)
        self.assertTrue(np.isfinite(result.score))
        self.assertEqual(result.evidence["score_type"], "isolation_forest_anomaly_score_not_probability")
        self.assertEqual(service.predict_application({}).status, InferenceStatus.FEATURE_MAPPING_UNAVAILABLE)


if __name__ == "__main__":
    unittest.main()
