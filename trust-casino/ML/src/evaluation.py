"""Validation-only metrics helpers for supervised probability scores."""

from typing import Any

import numpy as np
from sklearn.metrics import (average_precision_score, brier_score_loss,
                             confusion_matrix, f1_score, precision_score,
                             recall_score, roc_auc_score)


def binary_validation_metrics(y_true: Any, scores: Any, *, threshold: float) -> dict[str, Any]:
    """Calculate threshold and ranking metrics for an explicitly held-out split."""
    labels = np.asarray(y_true)
    predictions = np.asarray(scores, dtype=float)
    if labels.ndim != 1 or predictions.ndim != 1 or len(labels) != len(predictions):
        raise ValueError("Labels and scores must be equal-length one-dimensional arrays.")
    if len(labels) == 0 or not np.isin(labels, [0, 1]).all():
        raise ValueError("A nonempty binary validation target is required.")
    if not np.isfinite(predictions).all() or ((predictions < 0) | (predictions > 1)).any():
        raise ValueError("Scores must be finite values in [0, 1].")
    if not 0 <= threshold <= 1:
        raise ValueError("threshold must be in [0, 1].")
    predicted_labels = (predictions >= threshold).astype("int8")
    return {
        "split_role": "validation_only",
        "threshold": float(threshold),
        "precision": float(precision_score(labels, predicted_labels, zero_division=0)),
        "recall": float(recall_score(labels, predicted_labels, zero_division=0)),
        "f1": float(f1_score(labels, predicted_labels, zero_division=0)),
        "roc_auc": float(roc_auc_score(labels, predictions)) if len(np.unique(labels)) == 2 else None,
        "pr_auc": float(average_precision_score(labels, predictions)),
        "brier_score": float(brier_score_loss(labels, predictions)),
        "confusion_matrix": confusion_matrix(labels, predicted_labels, labels=[0, 1]).tolist(),
        "row_count": int(len(labels)),
        "probabilities_calibrated": False,
    }
