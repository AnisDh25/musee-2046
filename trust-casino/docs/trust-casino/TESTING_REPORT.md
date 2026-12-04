# Trust Casino testing report

## Research notebook execution

The user reports running notebooks 00â€“10 successfully. Saved notebook outputs confirm training/export completed without cell errors. Notebook 11's saved output confirms all three artifact bundles passed manifest, loading, preprocessing, schema-order, and finite-score checks on 256-row samples.

The checks are smoke validation only. They do not measure performance, calibration, fairness, live compatibility, or production readiness. IEEE-CIS test labels were not loaded. The full result is ML/reports/artifact_smoke_validation.json.

## Unit tests added

Standard-library unittest coverage is in ML/tests/ for IEEE train/test target rules, feature ordering, one-row-per-order delivery features, IEEE categorical normalization, positive price validation, and seller as-of cutoffs. ML/notebooks/12_ml_unit_test_runner.ipynb runs these tests in the user active Jupyter environment.

## Execution status

The local Casino environment uses Python 3.12.3. The combined regression command is `.\.venv\Scripts\python.exe -m pytest ML/tests backend/tests -q` from PowerShell. The current app, sync API, host adapters, and research-analysis route passed 22 tests across ML and backend. The API integration test scores real Olist feature rows and unlabeled IEEE-CIS test features; risk levels remain UNKNOWN. The single warning is Starlette's deprecation notice for using `httpx` with `TestClient`; it does not fail the suite.

`.\.venv\Scripts\alembic.exe upgrade head` applied the Casino-only `0003_research_dataset_marker` migration successfully to the ignored local SQLite database. All three model bundles report `MODEL_READY` in the running app; generic live-application inference remains disabled. `node --check frontend/js/app.js` completed without a syntax error.

These checks cover local model artifacts and backend service/API behavior, not a production integration. A real host transaction provider, authentication identity, Dealer model provider, verified-transaction event, and host decision workflow are not present in this checkout.

