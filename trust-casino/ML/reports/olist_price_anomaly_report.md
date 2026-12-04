# Olist price anomaly analysis

Model version: olist-price-anomaly-v0.1

- Training items: 90,118; validation items: 22,532.
- Training ends 2018-05-24 09:32:10; validation starts 2018-05-24 09:38:53.
- Reference levels: {'category': 14886, 'product': 7608, 'global': 38}.
- Robust score >= 3 examples: 1,454.
- Isolation Forest top-2% examples: 451.
- Both scores are anomaly indicators, not fraud probabilities. No classification metrics are calculated because no validated anomaly labels exist.
- Reference prices use training-window observations only; sparse products/categories fall back to broader history.
- Olist prices are historical Brazilian marketplace prices, not current Tunisian market prices. Low price alone is not evidence of fraud.
