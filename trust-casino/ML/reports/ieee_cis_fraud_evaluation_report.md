# IEEE-CIS fraud validation report

Generated: 2026-12-03T22:02:46.827296+00:00

## Validation protocol

- Training rows: 472,432; validation rows: 118,108.
- Chronological cutoff TransactionDT: 12192900.0.
- Train positive rate: 0.03514; validation positive rate: 0.03441.
- Preprocessing and imbalance handling were fitted inside each training pipeline.
- TransactionID was excluded; test labels and sample_submission.csv were not used.
- Selected base feature groups were TransactionAmt, ProductCD, card/address/email, C/D, M, and device/identity. V-series features were withheld pending ablation review.

## Validation metrics

| model | average_precision_pr_auc | roc_auc | precision_at_0_5 | recall_at_0_5 | f1_at_0_5 | brier_score | best_f1_threshold | best_f1_validation | threshold_for_recall_at_least_0_80 | precision_at_recall_threshold | recall_at_recall_threshold | fit_and_predict_seconds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| XGBoost | 0.49023 | 0.90859 | 0.19885 | 0.76698 | 0.31582 | 0.09145 | 0.81232 | 0.48090 | 0.45496 | 0.17669 | 0.80020 | 20.52000 |
| Random Forest | 0.41379 | 0.87291 | 0.17223 | 0.64493 | 0.27186 | 0.12695 | 0.69961 | 0.43139 | 0.41650 | 0.11802 | 0.80044 | 66.52000 |
| Logistic Regression | 0.19506 | 0.80792 | 0.08949 | 0.74360 | 0.15975 | 0.18337 | 0.87971 | 0.26337 | 0.41740 | 0.07743 | 0.80020 | 93.48000 |

## Limitations

- Thresholds were selected and scored on the same validation period; use an independent later period before relying on a threshold.
- Constant-prevalence Brier baseline: 0.03323; all model Brier scores above baseline: True.
- Scores are not calibrated probabilities unless calibration is validated on a separate chronological period.
- IEEE-CIS anonymized features do not imply a mapping to live application transactions.
- The official test set has no ground-truth labels and was not scored for performance.

Highest validation PR-AUC model: XGBoost.
