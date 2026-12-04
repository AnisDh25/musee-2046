"""Inference for IEEE-CIS research data; no live transaction mapping is assumed."""

from pathlib import Path
from typing import Any

import pandas as pd

from .inference import ResearchInferenceService
from .preprocessing import prepare_ieee_features
from .schemas import InferenceResult, InferenceStatus


class FraudModelService(ResearchInferenceService):
    model_name = "ieee_cis_fraud"
    required_packages = ("numpy", "pandas", "scikit_learn", "xgboost", "joblib")

    def predict_application(self, transaction: dict[str, Any]) -> InferenceResult:
        """Return an explicit non-prediction until a real field mapping is validated."""
        if self.bundle is None:
            return self.availability
        return self.unavailable_for_application()

    def predict_research(self, row: dict[str, Any]) -> InferenceResult:
        """Score an IEEE-CIS-shaped record for research/demo use only."""
        if self.bundle is None:
            return self.availability
        schema = self.bundle.schema
        names = schema["feature_names"]
        error = self.validate_record(row, names)
        if error is None:
            error = self.validate_numeric_values(row, schema["numeric_features"])
        if error:
            return InferenceResult(InferenceStatus.INVALID_INPUT, self.model_name,
                                   self.bundle.metadata["model_version"], message=error)
        try:
            frame = prepare_ieee_features(pd.DataFrame([row]), names,
                                          schema["categorical_features"])
            score = float(self._score(frame)[0])
            return InferenceResult(InferenceStatus.MODEL_READY, self.model_name,
                self.bundle.metadata["model_version"], score=score,
                evidence={"score_type": "uncalibrated_research_score",
                          "dataset": "IEEE-CIS", "live_field_mapping": "unavailable"})
        except Exception as exc:
            return InferenceResult(InferenceStatus.PREDICTION_FAILED, self.model_name,
                self.bundle.metadata["model_version"], message=str(exc))


def create_fraud_service(artifacts_root: str | Path) -> FraudModelService:
    return FraudModelService(artifacts_root)
