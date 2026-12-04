# Model evaluation and explainability report

Generated: 2026-12-03T22:07:04.834649+00:00

## Olist delivery validation

- Validation prevalence: 0.05292; constant-prevalence Brier baseline: 0.05012.
| model | average_precision_pr_auc | roc_auc | brier_score |
| --- | --- | --- | --- |
| Logistic Regression | 0.10621 | 0.71450 | 0.25585 |
| XGBoost | 0.10161 | 0.71218 | 0.12410 |
| Random Forest | 0.08965 | 0.70218 | 0.07235 |

## IEEE-CIS fraud validation

- Validation prevalence: 0.03441; no-skill PR-AUC reference: 0.03441; constant-prevalence Brier baseline: 0.03323.
| model | average_precision_pr_auc | roc_auc | brier_score |
| --- | --- | --- | --- |
| XGBoost | 0.49023 | 0.90859 | 0.09145 |
| Random Forest | 0.41379 | 0.87291 | 0.12695 |
| Logistic Regression | 0.19506 | 0.80792 | 0.18337 |

The two targets and datasets are different; compare models only within each task.

## IEEE-CIS explanation

- TreeSHAP was computed for 500 chronological validation rows using the refit XGBoost pipeline.
- Maximum raw-margin additivity error: 2.8610229e-06.
- Global importance is mean absolute contribution grouped by original input field; it is not causal evidence or a calibrated risk score.
- Detailed summary: ieee_cis_xgboost_treeshap_importance.csv.

## Limitations

- Both evaluation reports show model Brier scores above their constant-prevalence baselines; outputs are not calibrated probabilities.
- Thresholds in the task reports were selected and scored on the same validation period; use a later independent period for final threshold selection.
- IEEE-CIS features are anonymized competition data and have no demonstrated mapping to application transactions.
- Olist results describe historical Brazilian marketplace data and do not establish present-day Tunisian delivery or price behavior.
- No model is exported or designated production-ready by this notebook.
