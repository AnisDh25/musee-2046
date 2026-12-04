# Exported artifact smoke validation

- Manifest generation time: 2026-12-03T22:22:02.285109+00:00
- Status: all artifact load and inference checks passed.
- Production eligible: no; all bundles are research-only.

| Model | Version | Rows checked | Transformed features | Score range |
|---|---|---:|---:|---:|
| olist_delivery | olist-delivery-logistic-v0.1 | 256 | 113 | 0.040924–0.829768 |
| ieee_cis_fraud | ieee-cis-fraud-xgboost-v0.1 | 256 | 3934 | 0.0194834–0.985458 |
| olist_price_anomaly | olist-price-iforest-v0.1 | 256 | 71 | -0.37529–-0.319982 |

## Limits

- This smoke check validates loading, feature order, preprocessing, and finite outputs only.
- It does not measure generalization, calibration, fairness, or live-system compatibility.
- IEEE-CIS test labels were not read; its scores are not production probabilities.
- Olist data is historical Brazilian data and does not establish current Tunisian performance.
