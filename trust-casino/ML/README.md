# Trust Casino ML workspace

This directory contains the authorized raw Olist and IEEE-CIS datasets under `data/raw/`. Raw files are ignored by Git and must not be changed. Only these two datasets are authorized for the initial work.

## Notebook execution order

1. `notebooks/00_data_inventory_and_quality_audit.ipynb` â€” completed; report and dictionaries generated.
2. `notebooks/01_olist_exploratory_analysis.ipynb` â€” completed.
3. `notebooks/02_ieee_cis_exploratory_analysis.ipynb` â€” completed.
4. `notebooks/03_olist_delivery_feature_engineering.ipynb` â€” completed; one-row-per-order feature table generated.
5. `notebooks/04_olist_delivery_model_comparison.ipynb` â€” completed; chronological validation metrics generated.
6. `notebooks/05_olist_seller_reliability_analysis.ipynb` â€” completed; seller summary and as-of history generated.
7. `notebooks/06_olist_price_anomaly_detection.ipynb` â€” completed; anomaly validation report generated.
8. `notebooks/07_ieee_cis_preprocessing_and_features.ipynb` â€” completed; joined Parquet and schema/missingness reports generated.
9. `notebooks/08_ieee_cis_fraud_model_comparison.ipynb` â€” completed; chronological metrics and calibration diagnostics generated.
10. `notebooks/09_model_evaluation_and_explainability.ipynb` â€” completed; consolidated report and sampled IEEE XGBoost TreeSHAP generated.
11. `notebooks/10_final_training_and_export.ipynb` â€” completed; writes three research-only, versioned model bundles.
12. `notebooks/11_artifact_inference_smoke_validation.ipynb` â€” completed; all three bundles loaded and passed small-sample inference checks without reading IEEE-CIS test labels. Reports are in `reports/artifact_smoke_validation.*`.

Supplementary unit-test runner: notebooks/12_ml_unit_test_runner.ipynb runs the reusable ML helper tests in the active Jupyter kernel. It is separate from the model training and inference notebook sequence.
Set up Python with the packages in `requirements.txt` in a dedicated environment and start Jupyter from the project root. The IEEE notebook reads selected columns to limit memory use.

## Reusable modules and unit checks

The src folder contains shared dataset validation, leakage-aware feature construction, version-checked artifact loading, explicit-status inference services, seller as-of statistics, and validation metrics. The Casino app exposes a research-only route for exact Olist/IEEE-CIS feature rows tagged with their source dataset. Generic host transactions still report FEATURE_MAPPING_UNAVAILABLE until fields are audited and mapped; research scores never update the risk level or approve transactions.

The standard-library unit suite passed all 10 tests under the notebook environment Python 3.12.3. Run it from the project root with python -m unittest discover -s ML/tests; the supplementary notebook 12 is also available to rerun the suite in Jupyter.
The notebooks use the exact relative paths ML/data/raw/olist/ and ML/data/raw/ieee_cis/. The user has executed notebooks 00–11 in Jupyter; reports, processed data, and research-only artifacts are under reports/, data/processed/, and artifacts/. The ML unit suite was run through the Python environment used by that notebook kernel.




