"""Validated paths and small helpers for the two authorized raw datasets."""

from pathlib import Path
from typing import Iterable

import pandas as pd

OLIST_FILES = (
    "olist_customers_dataset.csv",
    "olist_geolocation_dataset.csv",
    "olist_order_items_dataset.csv",
    "olist_order_payments_dataset.csv",
    "olist_order_reviews_dataset.csv",
    "olist_orders_dataset.csv",
    "olist_products_dataset.csv",
    "olist_sellers_dataset.csv",
    "product_category_name_translation.csv",
)
IEEE_FILES = (
    "sample_submission.csv",
    "test_identity.csv",
    "test_transaction.csv",
    "train_identity.csv",
    "train_transaction.csv",
)


def find_project_root(start: str | Path | None = None) -> Path:
    """Find the nearest parent containing the uppercase ML directory."""
    current = Path(start or Path.cwd()).resolve()
    for candidate in (current, *current.parents):
        if (candidate / "ML").is_dir():
            return candidate
    raise FileNotFoundError("Could not find a project root containing the ML directory.")


def raw_dataset_dir(dataset: str, root: str | Path | None = None) -> Path:
    """Return an existing authorized raw-data directory; never create or alter it."""
    if dataset not in {"olist", "ieee_cis"}:
        raise ValueError("dataset must be 'olist' or 'ieee_cis'.")
    base = Path(root).resolve() if root else find_project_root()
    path = base / "ML" / "data" / "raw" / dataset
    if not path.is_dir():
        raise FileNotFoundError(f"Required raw dataset directory is missing: {path}")
    return path


def validate_expected_files(dataset: str, root: str | Path | None = None) -> list[Path]:
    """Validate that all expected source CSVs exist before loading any data."""
    directory = raw_dataset_dir(dataset, root)
    names: Iterable[str] = OLIST_FILES if dataset == "olist" else IEEE_FILES
    missing = [directory / name for name in names if not (directory / name).is_file()]
    if missing:
        formatted = ", ".join(str(path) for path in missing)
        raise FileNotFoundError(f"Missing expected {dataset} CSV file(s): {formatted}")
    return [directory / name for name in names]


def read_source_csv(dataset: str, filename: str, *, root: str | Path | None = None,
                    **read_csv_options) -> pd.DataFrame:
    """Read only a named, authorized source CSV; the source remains untouched."""
    expected = OLIST_FILES if dataset == "olist" else IEEE_FILES if dataset == "ieee_cis" else ()
    if filename not in expected:
        raise ValueError(f"{filename!r} is not an authorized {dataset!r} source file.")
    path = raw_dataset_dir(dataset, root) / filename
    if not path.is_file():
        raise FileNotFoundError(path)
    return pd.read_csv(path, **read_csv_options)
