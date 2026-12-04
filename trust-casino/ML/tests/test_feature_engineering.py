import unittest

import pandas as pd

from ML.src.feature_engineering import (DELIVERY_FEATURES, DELIVERY_FORBIDDEN_FEATURES,
                                        build_delivery_features)
from ML.src.preprocessing import prepare_ieee_features, prepare_price_features


class FeatureEngineeringTests(unittest.TestCase):
    def test_delivery_build_is_one_row_per_eligible_order_and_excludes_leakage(self):
        orders = pd.DataFrame({
            "order_id": ["o1", "o2"], "customer_id": ["c1", "c2"],
            "order_status": ["delivered", "canceled"],
            "order_purchase_timestamp": pd.to_datetime(["2018-01-01", "2018-01-02"]),
            "order_delivered_customer_date": pd.to_datetime(["2018-01-09", None]),
            "order_estimated_delivery_date": pd.to_datetime(["2018-01-08", "2018-01-10"]),
        })
        items = pd.DataFrame({"order_id": ["o1"], "order_item_id": [1], "product_id": ["p1"],
                              "seller_id": ["s1"], "price": [20.0], "freight_value": [3.0]})
        products = pd.DataFrame({"product_id": ["p1"], "product_category_name": ["books"]})
        customers = pd.DataFrame({"customer_id": ["c1", "c2"], "customer_state": ["SP", "RJ"]})
        sellers = pd.DataFrame({"seller_id": ["s1"], "seller_state": ["SP"]})
        result = build_delivery_features(orders, items, products, customers, sellers)
        self.assertEqual(len(result), 1)
        self.assertEqual(result.iloc[0]["is_late"], 1)
        self.assertEqual(result["order_id"].nunique(), 1)
        self.assertTrue(set(DELIVERY_FEATURES).issubset(result.columns))
        self.assertFalse(set(DELIVERY_FEATURES).intersection(DELIVERY_FORBIDDEN_FEATURES))

    def test_ieee_integer_categories_become_categorical_strings(self):
        frame = pd.DataFrame({"card1": [123.0, None], "ProductCD": ["W", None], "TransactionAmt": [10.0, 20.0]})
        prepared = prepare_ieee_features(frame, ["card1", "ProductCD", "TransactionAmt"], ["card1", "ProductCD"])
        self.assertEqual(prepared["card1"].iloc[0], "123")
        self.assertTrue(pd.isna(prepared["card1"].iloc[1]))

    def test_price_features_require_positive_prices(self):
        frame = pd.DataFrame({"price": [10.0], "freight_value": [2.0], "product_category_name": ["books"]})
        self.assertIn("log_price", prepare_price_features(frame).columns)
        frame.loc[0, "price"] = 0
        with self.assertRaises(ValueError):
            prepare_price_features(frame)


if __name__ == "__main__":
    unittest.main()
