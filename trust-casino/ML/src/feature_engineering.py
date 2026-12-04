"""Leakage-aware feature builders used by the Olist research notebooks."""

import numpy as np
import pandas as pd

from .preprocessing import prepare_price_features

DELIVERY_NUMERIC_FEATURES = [
    "purchase_weekday", "purchase_month", "purchase_hour", "estimated_lead_days",
    "item_count", "price_sum", "price_mean", "freight_sum", "freight_mean",
    "product_count", "seller_count", "seller_state_count", "category_count",
]
DELIVERY_CATEGORICAL_FEATURES = ["customer_state", "dominant_category"]
DELIVERY_FEATURES = DELIVERY_NUMERIC_FEATURES + DELIVERY_CATEGORICAL_FEATURES
DELIVERY_FORBIDDEN_FEATURES = {
    "order_delivered_customer_date", "order_status", "order_approved_at",
    "order_delivered_carrier_date", "is_late",
}


def build_delivery_features(orders: pd.DataFrame, items: pd.DataFrame,
                            products: pd.DataFrame, customers: pd.DataFrame,
                            sellers: pd.DataFrame) -> pd.DataFrame:
    """Build one row per eligible delivered order; exclude post-purchase outcomes."""
    required_orders = {"order_id", "customer_id", "order_status", "order_purchase_timestamp",
                       "order_delivered_customer_date", "order_estimated_delivery_date"}
    required_items = {"order_id", "order_item_id", "product_id", "seller_id", "price", "freight_value"}
    for label, data, required in (("orders", orders, required_orders), ("items", items, required_items)):
        missing = required - set(data.columns)
        if missing:
            raise ValueError(f"{label} is missing columns: {sorted(missing)}")
    for label, data, required in (
        ("products", products, {"product_id", "product_category_name"}),
        ("customers", customers, {"customer_id", "customer_state"}),
        ("sellers", sellers, {"seller_id", "seller_state"}),
    ):
        missing = required - set(data.columns)
        if missing:
            raise ValueError(f"{label} is missing columns: {sorted(missing)}")
    if orders["order_id"].duplicated().any():
        raise ValueError("Orders must contain one row per unique order_id.")
    orders = orders.copy()
    for column in ("order_purchase_timestamp", "order_delivered_customer_date",
                   "order_estimated_delivery_date"):
        orders[column] = pd.to_datetime(orders[column], errors="coerce")
    eligible = (
        orders["order_status"].eq("delivered")
        & orders["order_delivered_customer_date"].notna()
        & orders["order_estimated_delivery_date"].notna()
        & orders["order_purchase_timestamp"].notna()
    )
    base = orders.loc[eligible, ["order_id", "customer_id", "order_purchase_timestamp",
                                "order_estimated_delivery_date",
                                "order_delivered_customer_date"]].copy()
    base["is_late"] = (base["order_delivered_customer_date"] >
                       base["order_estimated_delivery_date"]).astype("int8")
    item_agg = items.groupby("order_id", as_index=False).agg(
        item_count=("order_item_id", "count"), price_sum=("price", "sum"),
        price_mean=("price", "mean"), freight_sum=("freight_value", "sum"),
        freight_mean=("freight_value", "mean"), product_count=("product_id", "nunique"),
        seller_count=("seller_id", "nunique"))
    item_products = items.merge(products[["product_id", "product_category_name"]],
                                on="product_id", how="left", validate="many_to_one")
    category_agg = item_products.groupby("order_id").agg(
        category_count=("product_category_name", "nunique"),
        dominant_category=("product_category_name",
                           lambda values: values.mode().iloc[0] if not values.mode().empty else pd.NA)
    ).reset_index()
    item_sellers = items.merge(sellers[["seller_id", "seller_state"]],
                               on="seller_id", how="left", validate="many_to_one")
    seller_agg = item_sellers.groupby("order_id").agg(
        seller_state_count=("seller_state", "nunique")).reset_index()
    features = (base.merge(customers[["customer_id", "customer_state"]], on="customer_id",
                           how="left", validate="many_to_one")
        .merge(item_agg, on="order_id", how="left", validate="one_to_one")
        .merge(category_agg, on="order_id", how="left", validate="one_to_one")
        .merge(seller_agg, on="order_id", how="left", validate="one_to_one"))
    purchase = features["order_purchase_timestamp"]
    estimated = features["order_estimated_delivery_date"]
    features["purchase_weekday"] = purchase.dt.day_of_week.astype("int8")
    features["purchase_month"] = purchase.dt.month.astype("int8")
    features["purchase_hour"] = purchase.dt.hour.astype("int8")
    features["estimated_lead_days"] = (estimated - purchase).dt.total_seconds() / 86400
    if features["order_id"].duplicated().any():
        raise AssertionError("Feature construction multiplied order rows.")
    if DELIVERY_FORBIDDEN_FEATURES.intersection(DELIVERY_FEATURES):
        raise AssertionError("A target or post-purchase field entered the feature schema.")
    return features


def build_price_features(frame: pd.DataFrame) -> pd.DataFrame:
    """Build model inputs from raw price rows while preserving source identifiers."""
    model_features = prepare_price_features(frame)
    for column in ("product_id", "price", "freight_value"):
        if column in frame.columns:
            model_features[column] = frame[column]
    return model_features
