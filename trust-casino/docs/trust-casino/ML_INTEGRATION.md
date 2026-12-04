# Trust Casino ML integration

## What runs

The app loads the three version-checked bundles exported by notebook 10. It never runs notebooks, retrains models, reads labels during inference, or treats model outputs as transaction decisions.

| Bundle | Research input | Output | Application use |
|---|---|---|---|
| `olist_delivery` | Exact 15-feature Olist order vector in `evidence.delivery` | Uncalibrated late-delivery score | Research-only on an explicitly tagged Olist row |
| `olist_price_anomaly` | Olist item fields `price`, `freight_value`, `product_category_name` (optional `product_id`) in `evidence.price` | Isolation Forest anomaly score and historical reference details | Research-only on an explicitly tagged Olist row |
| `ieee_cis_fraud` | Exact 54-feature IEEE-CIS vector in `evidence.security` | Uncalibrated IEEE-CIS research fraud score | Research-only on an explicitly tagged IEEE-CIS row |

All three artifacts were loaded in the local app and their real research inference paths were exercised through the Casino analysis API using processed Olist features and unlabeled IEEE-CIS test features. The API returns output provenance and keeps every `risk_level` at `UNKNOWN`.

## How a record becomes eligible

When the host pushes a transaction to `POST /api/source/transactions/sync`, it may include `research_dataset: "olist"` or `"ieee_cis"` only when the record truly comes from that dataset. Put exact model inputs in the matching `evidence` object:

- Olist: `evidence.delivery` and/or `evidence.price`.
- IEEE-CIS: `evidence.security`.

The complete feature schemas are in `ML/artifacts/*/feature_schema.json`. Missing or mismatched fields return `INVALID_INPUT` or `FEATURE_MAPPING_UNAVAILABLE`; the app does not fill fields with guesses. A normal host transaction with no research tag receives no research score.

For a local walkthrough, `python scripts/load_research_examples.py` syncs one real Olist row and one unlabeled IEEE-CIS test row from the already-authorized dataset files. Both are visibly labeled as research examples. This helper is restricted to development and is idempotent.

The analysis button runs `POST /api/investigations/{id}/analysis`. Results are stored on the matching card with model version and score type. The score is explicitly research-only; it never changes card risk level, roulette outcome, approval, escrow, or fulfillment.

## Status and deployment limits

`GET /api/ml/availability` reports artifact load status separately from live application readiness. Production and generic application inference remain disabled. The artifacts were trained on historical Brazilian Olist data and an IEEE-CIS competition dataset; they are not validated for current transactions or another geography.

Seller reliability remains a set of historical as-of statistics, not a classifier. It requires a real seller/order history and cutoff time; the standalone Casino checkout does not invent those inputs. A production model needs an audited host field mapping, domain validation, calibration, monitoring, and a rollback plan.
