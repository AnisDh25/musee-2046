# Trust Casino API

Base path: `/api`. Authenticated routes use a Bearer identity token. In local development, `/api/auth/dev-token` issues the configured local identity; it is unavailable outside development.

## Implemented routes

| Method and path | Purpose |
|---|---|
| `GET /health` | Service health and transaction-provider status (`/api/health`) |
| `GET /transactions` | Read visible transactions from the configured host provider; empty with `FEATURE_MAPPING_UNAVAILABLE` when absent |
| `GET /player/dashboard` | Casino level, XP, chip balance, investigation counts, achievements |
| `GET /investigations` | Owned investigation history with cursor and limit |
| `POST /investigations` | Create an investigation for a provider-visible transaction |
| `GET /investigations/{id}` | Retrieve an owned investigation |
| `GET /investigations/{id}/report` | Report and risk-card provenance |
| `GET /investigations/{id}/cards` | List risk cards |
| `POST /investigations/{id}/cards/review` | Mark a card reviewed; completing all four earns one +15 TC ledger entry |
| `POST /investigations/{id}/missing-evidence` | Record a missing source on an empty UNKNOWN card; an idempotent +10 TC reward |
| `POST /investigations/{id}/complete` | Complete an investigation after all four cards are reviewed; +20 TC once |
| `POST /investigations/{id}/analysis` | Runs compatible notebook artifacts on explicitly tagged, dataset-shaped research inputs |
| `GET /roulette/config` | Versioned categories and no-decision-effect statement |
| `POST /investigations/{id}/roulette/spin` | Server-side spin; requires `idempotency_key` |
| `GET /investigations/{id}/roulette/history` | Owned spin history |
| `GET /investigations/{id}/dealer` | Dealer conversation |
| `POST /investigations/{id}/dealer` | Evidence-grounded provider answer; references must be card IDs in this investigation |
| `GET /rewards/balance` | Ledger-derived virtual balance; non-transferable and non-redeemable |
| `GET /rewards/ledger` | Append-only reward history |
| `GET /achievements` | Achievement progress |
| `GET /ml/availability` | Research artifact and live-mapping availability |

## Provider contracts and limits

`POST /source/transactions/sync` is the host push API. It requires `X-Trust-Casino-Source-Key`, configured through `TRUST_CASINO_SOURCE_API_TOKEN`, and accepts batches of real transaction summaries, each scoped to the host user ID. It idempotently inserts or updates the Casino read-only snapshot by `(user_id, transaction_id)`. `GET /transactions` serves only the matching signed-in user's snapshots. Keep the source key on servers, never in browser code.

The built-in read-only HTTP adapter is `backend.app.integrations.host_transactions:create_provider`. Configure the host base URL and server-to-server token in `.env`, then set `TRUST_CASINO_TRANSACTION_PROVIDER` to that factory. The host must expose `GET /api/trust-casino/transactions?user_id=...` and `GET /api/trust-casino/transactions/{id}?user_id=...`, enforce that user's transaction visibility, and return the response shape in the deployment guide. Evidence fields populate their matching cards; risk levels stay UNKNOWN without a validated model.

The built-in Dealer HTTP adapter is `backend.app.integrations.host_dealer:create_provider`. It calls the host's `POST /api/trust-casino/dealer/answer` endpoint with only user text and this investigation's evidence cards. The response must expose `text`, `provider`, optional `model`, and `evidence_references` containing only supplied card IDs. The Casino endpoint persists both user and Dealer messages and rejects out-of-scope references.

Current authentication is local development only. Host identity, decision governance, verified-transaction rewards, rate limiting, and production observability require integration with the actual host application. Roulette never updates a risk score or decision. The Dealer cannot approve transactions.

Research analysis accepts only an explicit `research_dataset` tag (`olist` or `ieee_cis`) and exact model feature dictionaries under the corresponding evidence category. Scores are research-only, remain separate from risk levels, and never authorize transactions. Untagged host records receive `FEATURE_MAPPING_UNAVAILABLE` and no score.

Standard errors include `FEATURE_MAPPING_UNAVAILABLE`, `MODEL_UNAVAILABLE`, `MODEL_NOT_TRAINED`, and `PREDICTION_FAILED`.
