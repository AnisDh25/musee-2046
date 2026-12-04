# Model-to-application feature compatibility

## Status

The table below is the original generic host-app compatibility audit. The local app now supports a separate research path for explicitly tagged Olist/IEEE-CIS rows with exact artifact-shaped inputs. That research path does not establish compatibility with real host transactions; those remain unmapped unless their real fields are audited.

The host application's source and transaction schema are not present in this workspace. Every feature below remains MISSING from the live application mapping. A similarly named application field is not treated as compatible without source, transformation, and prediction-time evidence.

### Olist delivery classifier

| Source feature | Training transformation/type | Application equivalent | Available at prediction time | Status |
|---|---|---|---|---|
| Olist derived: purchase_weekday | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: purchase_month | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: purchase_hour | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: estimated_lead_days | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: item_count | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: price_sum | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: price_mean | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: freight_sum | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: freight_mean | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: product_count | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: seller_count | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: seller_state_count | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: category_count | Median imputation and standardization | Unknown | Unknown | MISSING |
| Olist derived: customer_state | Most-frequent imputation and one-hot encoding | Unknown | Unknown | MISSING |
| Olist derived: dominant_category | Most-frequent imputation and one-hot encoding | Unknown | Unknown | MISSING |

### IEEE-CIS fraud classifier

| Source feature | Training transformation/type | Application equivalent | Available at prediction time | Status |
|---|---|---|---|---|
| IEEE-CIS: TransactionDT | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: TransactionAmt | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: dist1 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: dist2 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C1 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C2 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C3 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C4 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C5 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C6 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C7 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C8 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C9 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C10 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C11 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C12 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C13 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: C14 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: D1 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: D2 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: D3 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: D4 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: D5 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: D10 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: D15 | Median imputation and standardization | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: ProductCD | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: card1 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: card2 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: card3 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: card4 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: card5 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: card6 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: addr1 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: addr2 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: P_emaildomain | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: R_emaildomain | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M1 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M2 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M3 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M4 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M5 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M6 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M7 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M8 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: M9 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: DeviceType | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: DeviceInfo | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: id_12 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: id_15 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: id_31 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: id_35 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: id_36 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: id_37 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |
| IEEE-CIS: id_38 | Categorical normalization, most-frequent imputation, and one-hot encoding | Unknown; anonymized/source-specific | Unknown | MISSING |

### Olist price anomaly detector

| Source feature | Training transformation/type | Application equivalent | Available at prediction time | Status |
|---|---|---|---|---|
| Olist: log_price | Natural logarithm of price | Unknown | Unknown | MISSING |
| Olist: log_freight | Natural logarithm of one plus freight | Unknown | Unknown | MISSING |
| Olist: product_category_name | One-hot encoded product category | Unknown | Unknown | MISSING |

### Seller reliability statistics

Seller statistics are computed from historical seller-order outcomes and optional reviews. No application seller history, order lifecycle, review equivalents, or as-of cutoff is available here. Compatibility for order count, completion rate, late-delivery rate, cancellation rate, review average/volume, and distinct customer count is MISSING pending an application schema audit.

## Required follow-up

For each feature, identify its application source field, transformation, prediction-time availability, and validation evidence against the real transaction workflow. Reject name-only mappings. Do not fill absent application values with defaults. Until then, fraud and price application adapters return FEATURE_MAPPING_UNAVAILABLE, and delivery requires a verified feature contract.
