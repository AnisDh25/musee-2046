# Trust Casino implementation plan

## Current implementation status

The original plan below describes the pre-app audit. Since it was written, the user asked to create the app in this Casino folder. The local backend/frontend, sync endpoint, Alembic migrations, HTTP adapters, and research-only model route are now implemented and tested. The upstream host app still needs to call the sync API (or expose the configured pull endpoints); real host authentication and financial decision governance remain external.

The checklist below is retained as the original audit record; see the current API, deployment, and ML integration guides for implemented behavior.

## Phase 0 â€” repository audit

- [x] Inspect workspace and identify its contents.
- [x] Check the exact Olist and IEEE-CIS locations and expected file names.
- [x] Record architecture findings and unavailable application integration points.
- [ ] Repeat the application audit against the actual Casino application repository.

## Phase 1 â€” data inventory and quality

- [x] Confirm all 14 expected source CSV files exist.
- [x] Confirm source data stays under `ML/data/raw/` and is excluded by ignore patterns.
- [x] Add the data inventory notebook.
- [x] Execute the notebook and review its outputs (executed in the user's Jupyter kernel on 2026-12-03).
- [x] Generate row/column/type/missing/duplicate summaries and data dictionaries.
- [x] Check Olist order/customer/item/product/seller/payment/review joins, timestamp validity, IEEE fraud distribution, and train/test identity join coverage.
- [x] Review repeated Olist review IDs and geolocation duplicates: the 814 repeated review rows have no conflicting order/review scores; 261,831 geolocation rows are exact full-row duplicates. Neither table is used as a model feature.

## Phase 2 â€” independent ML capabilities

- [x] Add the Olist and IEEE-CIS exploratory analysis notebooks.
- [x] Execute notebooks 01 and 02 in the user's Jupyter kernel and review their outputs.
- [x] Add notebook 03 for one-row-per-order Olist delivery features and leakage checks.
- [x] Execute notebook 03; output contains 96,470 unique eligible orders, target counts 88,644 on-time and 7,826 late, and passed leakage assertions.
- [x] Add notebook 04 for chronological delivery model comparison (logistic regression, random forest, XGBoost).
- [x] Execute notebook 04; review actual validation results and record calibration/threshold limitations.
- [x] Generate the executed Olist delivery validation report and metrics CSV.
- [x] Add notebook 05 for seller components and strict as-of-time history.
- [x] Execute notebook 05; 3,095 sellers and 100,010 seller-order rows were analyzed, with 814 repeated review IDs and no conflicting scores within order/review pairs.
- [x] Add notebook 06 for historical price references and unsupervised anomaly scoring.
- [x] Execute notebook 06; 90,118 training items and 22,532 validation items were scored; 1,454 robust-score flags and 451 Isolation Forest top-2% examples, without fraud metrics.
- [x] Add notebook 07 for chunked IEEE-CIS left joins, stable dtypes, and feature schema checks.
- [x] Execute notebook 07; 590,540 training and 506,691 test rows joined; identity coverage and target labels confirmed; test identity id-XX headers normalized in memory.
- [x] Add notebook 08 for chronological fraud model comparison and calibration diagnostics.
- [x] Execute notebook 08; XGBoost led validation PR-AUC at 0.4902; Brier scores remain above the prevalence baseline.
- [x] Add notebook 09 for consolidated evaluation and sampled IEEE XGBoost TreeSHAP.
- [x] Execute notebook 09; TreeSHAP computed on 500 validation rows with additivity error 2.86e-6; consolidated evaluation report generated.
- [x] Add notebook 10 for final training, metadata, metrics, schemas, and artifact manifest.
- [x] Execute notebook 10 and review the artifact manifest; all three model bundles and recorded file sizes are present.
- [x] Add and execute notebook 11 for manifest, serialization, feature-schema, and inference smoke checks; all three bundles passed on 256-row samples.
- [x] Define four separate capabilities: delivery classification, IEEE fraud classification, seller statistics, and price anomaly detection.
- [x] Build leakage-aware/time-aware features and validation for delivery and fraud; seller and price analyses use as-of/temporal methods.
- [x] Compare supervised models and document limitations; anomaly scores remain distinct from fraud probabilities.
- [x] Add reusable ML helpers for data paths, validation, feature engineering, artifact loading, inference statuses, evaluation, and seller as-of statistics.
- [x] Add unittest coverage for data validation, feature construction, and seller time cutoffs.
- [x] Add a Jupyter unit-test runner so the suite can execute in the user active ML environment.
- [x] Run the ML unit suite under the notebook environment Python 3.12.3; all 10 tests passed, including inference against the three exported artifacts.

## Phases 3â€“4 â€” evaluation and artifacts

- [x] Generate delivery, fraud, and consolidated evaluation reports from executed validation runs.
- [x] Export versioned research-only artifacts after validation; production eligibility remains false for every bundle.

## Phase 5 â€” application ML integration

- [ ] Inspect real transaction fields and prepare a field-by-field compatibility matrix.
- [ ] Integrate only mapped, available-at-prediction-time features.
- [ ] Keep unsupported anonymized models in research/demo mode.
- [x] Add inference adapters that return FEATURE_MAPPING_UNAVAILABLE instead of generating live scores from unmapped fields.

## Phases 6â€“10 â€” backend, casino flows, API, frontend, secondary features

- [ ] Resume after the actual application repository and architecture are available.
- [ ] Preserve existing transaction governance; casino operations must never modify financial state or bypass mandatory controls.
- [ ] Use secure server-side outcomes and idempotent virtual reward ledger updates.

## Phases 11â€“12 â€” verification and documentation

- [x] Add ML unit coverage and execute it: 10 tests passed under Python 3.12.3.
- [x] Draft logical database, API, user, deployment, ML integration, and testing documentation with app-dependent details labeled.
- [ ] Use the application's established test framework and finalize integration documentation after its source is available.

## Original audit constraints

The initial checkout had no host application source or Git metadata. The notebooks, processed data, reports, and research-only artifacts remain in `ML/`. The local scaffold does not establish production model fit or host application compatibility.



# Implementation update (2026-12-04)

The original plan below was written after the initial audit found no host application source in this folder. Per the user's later instruction, a runnable local Casino scaffold was created in this workspace. Core local flows and fail-closed provider adapters are implemented; host identity, real transactions, verified status, production Dealer provider, and decision governance remain integration dependencies. Do not interpret the original audit's “pending” wording as a current description of the local scaffold; consult `API_DOCUMENTATION.md` and `DEPLOYMENT_GUIDE.md` for the current state.

