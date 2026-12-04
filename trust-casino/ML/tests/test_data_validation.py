import unittest

import pandas as pd

from ML.src.data_validation import validate_feature_columns, validate_ieee_frame


class DataValidationTests(unittest.TestCase):
    def test_ieee_train_requires_binary_target_and_unique_ids(self):
        frame = pd.DataFrame({"TransactionID": [1, 2], "isFraud": [0, 1]})
        validate_ieee_frame(frame, split="train")
        with self.assertRaises(ValueError):
            validate_ieee_frame(pd.DataFrame({"TransactionID": [1, 1], "isFraud": [0, 1]}), split="train")

    def test_ieee_test_rejects_target(self):
        with self.assertRaises(ValueError):
            validate_ieee_frame(pd.DataFrame({"TransactionID": [1], "isFraud": [0]}), split="test")

    def test_feature_order_is_preserved(self):
        frame = pd.DataFrame({"second": [2], "first": [1]})
        self.assertEqual(validate_feature_columns(frame, ["first", "second"]), ["first", "second"])
        with self.assertRaises(ValueError):
            validate_feature_columns(frame, ["missing"])


if __name__ == "__main__":
    unittest.main()
