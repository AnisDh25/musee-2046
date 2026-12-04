import unittest

import pandas as pd

from ML.src.seller_reliability import seller_reliability_as_of


class SellerReliabilityTests(unittest.TestCase):
    def test_future_orders_are_excluded_and_components_remain_separate(self):
        history = pd.DataFrame({
            "seller_id": ["s1", "s1"], "order_id": ["o1", "o2"],
            "order_purchase_timestamp": ["2020-01-01T00:00:00Z", "2020-02-01T00:00:00Z"],
            "order_status": ["delivered", "canceled"], "is_late": [1, None],
            "review_score": [5, None], "customer_id": ["c1", "c2"],
        })
        result = seller_reliability_as_of(history, "2020-02-01T00:00:00Z").iloc[0]
        self.assertEqual(result["historical_order_count"], 1)
        self.assertEqual(result["completed_order_rate"], 1.0)
        self.assertEqual(result["late_delivery_rate"], 1.0)
        self.assertEqual(result["average_review_score"], 5.0)
        self.assertNotIn("reliability_score", result.index)


if __name__ == "__main__":
    unittest.main()
