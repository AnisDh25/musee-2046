# IEEE-CIS preprocessing report

- Train rows: 590,540; test rows: 506,691.
- Train identity join coverage: 24.424%; test coverage: 28.007%.
- Training labels: {"0": 569877, "1": 20663}.
- TransactionID is retained only for traceability; TransactionDT is reserved for chronological splitting; isFraud is absent from test data.
- All training/test rows are left-joined to identity records; missing identity values remain missing.
- Test identity id-XX headers were normalized to id_XX in memory; raw CSVs were not changed.
- sample_submission.csv was not read or used as training data.
- Missingness is summarized in ieee_cis_train_missingness.csv.
- Joined feature files are processed copies; raw CSVs remain unchanged.
