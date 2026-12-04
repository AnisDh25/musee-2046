"""Input integrity checks shared by notebook and service code."""

from collections.abc import Iterable
import pandas as pd

from .data_loader import IEEE_FILES, OLIST_FILES, raw_dataset_dir


def inventory_expected_files(dataset: str, root=None) -> list[dict[str, object]]:
    """Return file presence and byte size without reading or changing CSV data."""
    directory = raw_dataset_dir(dataset, root)
    names = OLIST_FILES if dataset == "olist" else IEEE_FILES if dataset == "ieee_cis" else None
    if names is None:
        raise ValueError("dataset must be 'olist' or 'ieee_cis'.")
    return [
        {"filename": name, "exists": (directory / name).is_file(),
         "size_bytes": (directory / name).stat().st_size if (directory / name).is_file() else None}
        for name in names
    ]


def validate_ieee_frame(frame: pd.DataFrame, *, split: str) -> None:
    """Enforce target and identifier rules without treating test data as labeled."""
    if split not in {"train", "test"}:
        raise ValueError("split must be 'train' or 'test'.")
    required = {"TransactionID"}
    if split == "train":
        required.add("isFraud")
    missing = required - set(frame.columns)
    if missing:
        raise ValueError(f"{split} data is missing required columns: {sorted(missing)}")
    if split == "test" and "isFraud" in frame.columns:
        raise ValueError("IEEE-CIS test data must not contain an isFraud target.")
    if frame["TransactionID"].isna().any() or frame["TransactionID"].duplicated().any():
        raise ValueError("TransactionID must be present and unique within each split.")
    if split == "train":
        labels = set(frame["isFraud"].dropna().unique())
        if frame["isFraud"].isna().any() or not labels.issubset({0, 1}):
            raise ValueError("Training isFraud labels must be nonmissing binary values.")


def validate_feature_columns(frame: pd.DataFrame, required: Iterable[str]) -> list[str]:
    """Return required columns in canonical order or raise on missing features."""
    columns = list(required)
    missing = [column for column in columns if column not in frame.columns]
    if missing:
        raise ValueError(f"Missing required feature columns: {missing}")
    return columns
