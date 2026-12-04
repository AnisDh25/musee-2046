# Data sources and use

## Olist Brazilian E-Commerce Public Dataset

Local path: `ML/data/raw/olist/` (nine CSV files). The expected source is [Olist's Brazilian E-Commerce Public Dataset on Kaggle](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce). Public references identify its license as Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0); confirm the exact release and license terms against the original download/source record before redistributing data or derivatives. Attribution should identify Olist and the Kaggle dataset. Dataset dates and Brazilian geography limit how results generalize to current Tunisian commerce.

## IEEE-CIS Fraud Detection

Local path: `ML/data/raw/ieee_cis/` (five CSV files). The expected source is the [IEEE-CIS Fraud Detection competition](https://www.kaggle.com/c/ieee-fraud-detection). Kaggle's [competition rules](https://www.kaggle.com/c/ieee-fraud-detection/rules) state that competition rules apply in addition to Kaggle's Terms of Service; the data page identifies the files as subject to those rules. The training transaction file contains the `isFraud` target; official test files do not contain ground-truth labels. `sample_submission.csv` is not a training label source. Review the current competition terms and attribution requirements before redistribution; no broader reuse license is asserted here.

## Data handling

Raw files are local inputs and are not to be modified, renamed, moved, or committed. Only these two datasets are authorized for this initial ML work. Inventory and quality findings must be generated from the files actually present; no synthetic records or labels may be added.
