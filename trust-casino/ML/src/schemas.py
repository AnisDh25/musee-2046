"""Stable service response types shared by the ML inference modules."""

from dataclasses import asdict, dataclass, field
from enum import StrEnum
from typing import Any


class InferenceStatus(StrEnum):
    MODEL_READY = "MODEL_READY"
    MODEL_NOT_TRAINED = "MODEL_NOT_TRAINED"
    MODEL_UNAVAILABLE = "MODEL_UNAVAILABLE"
    INVALID_INPUT = "INVALID_INPUT"
    FEATURE_MAPPING_UNAVAILABLE = "FEATURE_MAPPING_UNAVAILABLE"
    PREDICTION_FAILED = "PREDICTION_FAILED"


@dataclass(frozen=True)
class InferenceResult:
    """A prediction result that keeps research scores distinct from decisions."""

    status: InferenceStatus
    model_name: str
    model_version: str | None = None
    score: float | None = None
    is_anomaly: bool | None = None
    evidence: dict[str, Any] = field(default_factory=dict)
    message: str | None = None

    def to_dict(self) -> dict[str, Any]:
        result = asdict(self)
        result["status"] = self.status.value
        return result
