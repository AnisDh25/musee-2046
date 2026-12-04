"""Small shared helpers for inference services with explicit failure statuses."""

from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

from .artifact_manager import (ArtifactCompatibilityError, ArtifactNotTrainedError,
                               load_model_bundle)
from .schemas import InferenceResult, InferenceStatus


class ResearchInferenceService:
    """Base for dataset-scoped inference; no implicit live-app field mapping."""

    model_name = ""
    required_packages = ("numpy", "pandas", "scikit_learn", "joblib")
    required_extra_files: tuple[str, ...] = ()

    def __init__(self, artifacts_root: str | Path):
        self.artifacts_root = Path(artifacts_root)
        self.bundle = None
        self._load_error: Exception | None = None
        try:
            self.bundle = load_model_bundle(
                self.artifacts_root, self.model_name,
                required_packages=self.required_packages,
                required_extra_files=self.required_extra_files)
        except Exception as exc:
            self._load_error = exc

    @property
    def availability(self) -> InferenceResult:
        if self.bundle is not None:
            return InferenceResult(InferenceStatus.MODEL_READY, self.model_name,
                                   self.bundle.metadata["model_version"])
        if isinstance(self._load_error, ArtifactNotTrainedError):
            status = InferenceStatus.MODEL_NOT_TRAINED
        elif isinstance(self._load_error, ArtifactCompatibilityError):
            status = InferenceStatus.MODEL_UNAVAILABLE
        else:
            status = InferenceStatus.MODEL_UNAVAILABLE
        return InferenceResult(status, self.model_name,
                               message=str(self._load_error) if self._load_error else "Not loaded.")

    def unavailable_for_application(self) -> InferenceResult:
        """Prevent research datasets from being presented as live-app predictions."""
        version = self.bundle.metadata["model_version"] if self.bundle else None
        return InferenceResult(
            InferenceStatus.FEATURE_MAPPING_UNAVAILABLE, self.model_name, version,
            message="No validated mapping from application transaction fields to this model exists.",
        )

    @staticmethod
    def validate_record(features: dict[str, Any], feature_names: list[str]) -> str | None:
        missing = [name for name in feature_names if name not in features]
        if missing:
            return f"Missing required feature(s): {', '.join(missing)}"
        return None

    @staticmethod
    def validate_numeric_values(features: dict[str, Any], numeric_features: list[str]) -> str | None:
        for name in numeric_features:
            value = features[name]
            if not pd.api.types.is_scalar(value):
                return f"Numeric feature {name!r} must be a scalar value."
            if value is None or pd.isna(value):
                continue
            try:
                numeric = float(value)
            except (TypeError, ValueError):
                return f"Numeric feature {name!r} must be numeric or missing."
            if not np.isfinite(numeric):
                return f"Numeric feature {name!r} must be finite or missing."
        return None

    def _score(self, frame: pd.DataFrame, *, anomaly: bool = False) -> np.ndarray:
        transformed = self.bundle.preprocessor.transform(frame)
        if anomaly:
            scores = self.bundle.model.score_samples(transformed)
        else:
            scores = self.bundle.model.predict_proba(transformed)[:, 1]
        values = np.asarray(scores, dtype=float)
        if values.shape != (len(frame),) or not np.isfinite(values).all():
            raise ValueError("Model returned missing, non-finite, or incorrectly shaped scores.")
        return values
