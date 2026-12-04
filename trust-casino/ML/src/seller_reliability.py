"""As-of seller statistics; descriptive indicators only, with no fraud label."""

from typing import Any

import pandas as pd


def seller_reliability_as_of(history: pd.DataFrame, as_of: Any) -> pd.DataFrame:
    """Aggregate seller history strictly before ``as_of``.

    ``history`` must contain one or more seller-order rows with purchase time,
    order outcome and optional review fields. The output keeps components
    separate; it intentionally does not create a composite legitimacy score.
    """
    required = {"seller_id", "order_id", "order_purchase_timestamp", "order_status"}
    missing = required - set(history.columns)
    if missing:
        raise ValueError(f"Seller history is missing columns: {sorted(missing)}")
    cutoff = pd.Timestamp(as_of)
    frame = history.copy()
    frame["order_purchase_timestamp"] = pd.to_datetime(
        frame["order_purchase_timestamp"], errors="coerce", utc=True)
    cutoff = cutoff.tz_localize("UTC") if cutoff.tzinfo is None else cutoff.tz_convert("UTC")
    frame = frame.loc[frame["order_purchase_timestamp"].notna()
                      & frame["order_purchase_timestamp"].lt(cutoff)].copy()
    if "review_created_at" in frame.columns:
        if "review_score" not in frame.columns:
            raise ValueError("review_created_at requires a review_score column.")
        frame["review_created_at"] = pd.to_datetime(frame["review_created_at"], errors="coerce", utc=True)
        future_reviews = frame["review_created_at"].isna() | frame["review_created_at"].ge(cutoff)
        frame.loc[future_reviews, "review_score"] = pd.NA
    # Multiple item rows for a seller/order count as one seller experience.
    frame = frame.sort_values("order_purchase_timestamp").drop_duplicates(
        ["seller_id", "order_id"], keep="first")
    frame["is_completed"] = frame["order_status"].eq("delivered").astype("int8")
    frame["is_cancelled"] = frame["order_status"].eq("canceled").astype("int8")
    aggregates: dict[str, tuple[str, str]] = {
        "historical_order_count": ("order_id", "count"),
        "completed_order_count": ("is_completed", "sum"),
        "canceled_order_count": ("is_cancelled", "sum"),
    }
    if "is_late" in frame.columns:
        frame["is_late"] = pd.to_numeric(frame["is_late"], errors="coerce").where(
            frame["order_status"].eq("delivered"))
        aggregates["late_delivery_count"] = ("is_late", "sum")
        aggregates["late_delivery_observation_count"] = ("is_late", "count")
    if "review_score" in frame.columns:
        frame["review_score"] = pd.to_numeric(frame["review_score"], errors="coerce")
        aggregates["average_review_score"] = ("review_score", "mean")
        aggregates["review_volume"] = ("review_score", "count")
    grouped = frame.groupby("seller_id", dropna=False).agg(**aggregates).reset_index()
    grouped["completed_order_rate"] = (
        grouped["completed_order_count"] / grouped["historical_order_count"])
    grouped["cancellation_rate"] = (
        grouped["canceled_order_count"] / grouped["historical_order_count"])
    if "late_delivery_count" in grouped:
        grouped["late_delivery_rate"] = (
            grouped["late_delivery_count"] / grouped["late_delivery_observation_count"]
        ).where(grouped["late_delivery_observation_count"].gt(0))
    if "customer_id" in frame.columns:
        customers = frame.groupby("seller_id", dropna=False)["customer_id"].nunique(dropna=True)
        grouped["distinct_customer_count"] = grouped["seller_id"].map(customers)
    grouped["as_of"] = cutoff
    grouped["interpretation"] = "historical descriptive indicator; not proof of legitimacy"
    return grouped
