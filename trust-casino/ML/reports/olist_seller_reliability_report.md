# Olist seller reliability analysis

Generated: 2026-12-03T21:33:16.058003+00:00

- Sellers analyzed: 3,095.
- Distinct seller-order records: 100,010.
- Repeated review_id rows in source: 814; conflicting order/review score pairs: 0.
- As-of snapshots: 100,010; snapshots use strictly earlier purchase, delivery, and review event times.
- Cancellation rate is retrospective only because cancellation event timestamps are unavailable.
- Reviews from multi-seller orders are associated with every seller on that order.
- Missing review history stays missing; low activity is not evidence of fraud or illegitimacy.
- Components are separate historical indicators; no composite score or supervised legitimacy label is produced.
