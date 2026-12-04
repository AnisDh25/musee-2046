"""Historical Olist price anomaly inference and reference-price explanations."""

from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

from .inference import ResearchInferenceService
from .preprocessing import prepare_price_features
from .schemas import InferenceResult, InferenceStatus


def _reference_row(table: pd.DataFrame, column: str, value: Any) -> dict[str, Any] | None:
    if value is None or (not isinstance(value, str) and pd.isna(value)):
        matched = table.loc[table[column].isna()]
    else:
        matched = table.loc[table[column].eq(value)]
    return None if matched.empty else matched.iloc[0].to_dict()


class PriceAnomalyService(ResearchInferenceService):
    model_name = "olist_price_anomaly"
    required_extra_files = ("price_references.joblib",)

    def __init__(self, artifacts_root: str | Path):
        super().__init__(artifacts_root)
        self.references = None
        if self.bundle is not None:
            try:
                self.references = joblib.load(self.artifacts_root / self.model_name / "price_references.joblib")
            except Exception as exc:
                self._load_error = exc
                self.bundle = None

    def predict_application(self, listing: dict[str, Any]) -> InferenceResult:
        """Do not imply Brazilian reference prices fit a live application market."""
        if self.bundle is None:
            return self.availability
        return self.unavailable_for_application()

    def predict_research(self, item: dict[str, Any]) -> InferenceResult:
        """Score a historical Olist-shaped item and include reference provenance."""
        if self.bundle is None:
            return self.availability
        required = ("price", "freight_value", "product_category_name")
        error = self.validate_record(item, list(required))
        if error:
            return InferenceResult(InferenceStatus.INVALID_INPUT, self.model_name,
                                   self.bundle.metadata["model_version"], message=error)
        try:
            price_value = float(item["price"])
            freight_value = float(item["freight_value"])
            if not np.isfinite(price_value) or price_value <= 0:
                raise ValueError("price must be a finite positive number.")
            if not np.isfinite(freight_value) or freight_value < 0:
                raise ValueError("freight_value must be a finite nonnegative number.")
        except (TypeError, ValueError) as exc:
            return InferenceResult(InferenceStatus.INVALID_INPUT, self.model_name,
                self.bundle.metadata["model_version"], message=str(exc))
        try:
            frame = pd.DataFrame([item])
            model_frame = prepare_price_features(frame)
            score = float(self._score(model_frame, anomaly=True)[0])
            label = int(self.bundle.model.predict(self.bundle.preprocessor.transform(model_frame))[0])
            refs = self.references
            chosen, level = None, "unavailable"
            product = _reference_row(refs["product"], "product_id", item.get("product_id")) if item.get("product_id") is not None else None
            category = _reference_row(refs["category"], "product_category_name", item.get("product_category_name"))
            if product and int(product["ref_count"]) >= refs["min_product_reference_count"]:
                chosen, level = product, "product"
            elif category and int(category["ref_count"]) >= refs["min_category_reference_count"]:
                chosen, level = category, "category"
            elif int(refs["global"]["ref_count"]) >= refs["min_global_reference_count"]:
                chosen, level = refs["global"], "global"
            price = float(item["price"])
            reference = float(chosen["reference_price"]) if chosen else None
            deviation = ((price - reference) / reference * 100.0
                         if reference is not None and reference > 0 else None)
            if label == -1:
                explanation = "The Isolation Forest marked this item unusual relative to its fitted historical sample."
            else:
                explanation = "The Isolation Forest did not mark this item unusual in its fitted historical sample."
            return InferenceResult(InferenceStatus.MODEL_READY, self.model_name,
                self.bundle.metadata["model_version"], score=score, is_anomaly=(label == -1),
                evidence={"score_type": "isolation_forest_anomaly_score_not_probability",
                    "reference_level": level, "reference_price": reference,
                    "price_deviation_pct": deviation,
                    "reference_sample_size": int(chosen["ref_count"]) if chosen else 0,
                    "explanation": explanation,
                    "dataset": "historical Olist Brazil"})
        except Exception as exc:
            return InferenceResult(InferenceStatus.PREDICTION_FAILED, self.model_name,
                self.bundle.metadata["model_version"], message=str(exc))


def create_price_anomaly_service(artifacts_root: str | Path) -> PriceAnomalyService:
    return PriceAnomalyService(artifacts_root)
