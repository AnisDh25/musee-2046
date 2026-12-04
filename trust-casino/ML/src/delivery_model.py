"""Inference for the Olist delivery research artifact."""

from pathlib import Path
from typing import Any

import pandas as pd

from .inference import ResearchInferenceService
from .schemas import InferenceResult, InferenceStatus


class DeliveryModelService(ResearchInferenceService):
    model_name = "olist_delivery"

    def predict_application(self, order: dict[str, Any]) -> InferenceResult:
        """Refuse live scoring until application fields are compatibility-checked."""
        if self.bundle is None:
            return self.availability
        return self.unavailable_for_application()

    def predict_research(self, features: dict[str, Any]) -> InferenceResult:
        """Score a row already expressed in the trained Olist feature schema."""
        if self.bundle is None:
            return self.availability
        names = self.bundle.schema["feature_names"]
        error = self.validate_record(features, names)
        if error is None:
            error = self.validate_numeric_values(features, self.bundle.schema["numeric_features"])
        if error:
            return InferenceResult(InferenceStatus.INVALID_INPUT, self.model_name,
                                   self.bundle.metadata["model_version"], message=error)
        try:
            row = pd.DataFrame([{name: features[name] for name in names}], columns=names)
            score = float(self._score(row)[0])
            return InferenceResult(InferenceStatus.MODEL_READY, self.model_name,
                self.bundle.metadata["model_version"], score=score,
                evidence={"score_type": "uncalibrated_late_delivery_score",
                          "dataset": "historical Olist Brazil"})
        except Exception as exc:
            return InferenceResult(InferenceStatus.PREDICTION_FAILED, self.model_name,
                self.bundle.metadata["model_version"], message=str(exc))


def create_delivery_service(artifacts_root: str | Path) -> DeliveryModelService:
    return DeliveryModelService(artifacts_root)
