"""Feature preparation that must match the exported notebook artifacts."""

import numpy as np
import pandas as pd

IEEE_NUMERIC_FEATURES = (
    ["TransactionDT", "TransactionAmt", "dist1", "dist2"]
    + [f"C{i}" for i in range(1, 15)]
    + ["D1", "D2", "D3", "D4", "D5", "D10", "D15"]
)
IEEE_CATEGORICAL_FEATURES = (
    ["ProductCD", "card1", "card2", "card3", "card4", "card5", "card6",
     "addr1", "addr2", "P_emaildomain", "R_emaildomain"]
    + [f"M{i}" for i in range(1, 10)]
    + ["DeviceType", "DeviceInfo", "id_12", "id_15", "id_31", "id_35",
       "id_36", "id_37", "id_38"]
)
IEEE_INTEGER_CATEGORICALS = ("card1", "card2", "card3", "card5", "addr1", "addr2")


def select_features(frame: pd.DataFrame, feature_names: list[str]) -> pd.DataFrame:
    """Select columns in artifact schema order and reject missing required fields."""
    missing = [name for name in feature_names if name not in frame.columns]
    if missing:
        raise ValueError(f"Missing required feature columns: {missing}")
    return frame.loc[:, feature_names].copy()


def prepare_ieee_features(frame: pd.DataFrame, feature_names: list[str],
                          categorical_features: list[str]) -> pd.DataFrame:
    """Apply the IEEE-CIS categorical dtype normalization used in training."""
    result = select_features(frame, feature_names)
    for column in IEEE_INTEGER_CATEGORICALS:
        if column in result.columns:
            values = pd.to_numeric(result[column], errors="coerce").round()
            result[column] = values.astype("Int64").astype("string")
    for column in categorical_features:
        result[column] = result[column].astype("object")
        result[column] = result[column].where(result[column].notna(), np.nan)
    return result


def prepare_price_features(frame: pd.DataFrame) -> pd.DataFrame:
    """Create the model's log-price and log-freight predictors without filling data."""
    required = {"price", "freight_value", "product_category_name"}
    missing = required - set(frame.columns)
    if missing:
        raise ValueError(f"Price input is missing columns: {sorted(missing)}")
    result = pd.DataFrame(index=frame.index)
    price = pd.to_numeric(frame["price"], errors="coerce")
    freight = pd.to_numeric(frame["freight_value"], errors="coerce")
    if (price.dropna() <= 0).any():
        raise ValueError("Price must be positive when provided.")
    if (freight.dropna() < 0).any():
        raise ValueError("Freight value cannot be negative.")
    result["log_price"] = np.log(price)
    result["log_freight"] = np.log1p(freight)
    result["product_category_name"] = frame["product_category_name"].astype("object")
    return result
