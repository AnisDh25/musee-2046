# Trust Casino deployment guide

## Local development

Use Python 3.12. From the Casino project root in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt -r ML/requirements.txt
Copy-Item .env.example .env
```

Set a unique random `TRUST_CASINO_AUTH_SECRET` in `.env`, then run `python run.py` and open `http://127.0.0.1:8000`. Development auto-creates the local Casino schema. `.env`, `.venv`, SQLite data, raw datasets, and model artifacts are ignored by Git.

## Database migrations

For non-development deployments, set `TRUST_CASINO_AUTO_CREATE_SCHEMA=false`, configure `DATABASE_URL`, then run `alembic upgrade head` before starting the ASGI app (`uvicorn backend.app.main:app`). The migration creates only Casino tables; it does not manage host user or transaction records.

## Required integration before a shared or production deployment

- Replace development token authentication with the host application's authenticated identity context.
- Implement the host API contracts below, then set `TRUST_CASINO_HOST_API_BASE_URL` and a dedicated `TRUST_CASINO_HOST_API_TOKEN` in `.env`. Enable the built-in adapters with `TRUST_CASINO_TRANSACTION_PROVIDER=backend.app.integrations.host_transactions:create_provider` and `TRUST_CASINO_DEALER_PROVIDER=backend.app.integrations.host_dealer:create_provider`.
- The transaction adapter is read-only and passes the authenticated Casino user ID to the host API. The host must authorize that ID and return only transactions visible to that user. It must never trust a caller-supplied identity without validating the service credential.
- The Dealer adapter sends only the user's message and structured evidence cards for that owned investigation. The host endpoint must use its evidence-grounded agent and return only supplied card IDs as references.
- Connect verification rewards to a trusted host event. This standalone checkout cannot verify a completed financial transaction and does not issue that reward.
- Configure TLS, production secrets, database backups, request limits, operational logging, and deployment-specific monitoring.

Optional provider import or setup errors fail closed and leave the web application available. Transaction listing/investigation and Dealer chat report unavailable until their real providers are installed. No transaction fixtures, predictions, or performance metrics are fabricated.

## Push source API (works when the host has no GET adapter)

The host application's backend can push a batch of real, user-visible transactions to `POST /api/source/transactions/sync`. Authenticate server-to-server using the `X-Trust-Casino-Source-Key` header, with the value of `TRUST_CASINO_SOURCE_API_TOKEN` from Casino's `.env`. The API upserts by `(user_id, transaction_id)`, so retries do not create duplicates. Casino then exposes those records only to the matching authenticated user and treats their risk as UNKNOWN until a validated model is mapped.

Request body:

```json
{
  "items": [{
    "user_id": "the-host-authenticated-user-id",
    "transaction_id": "the-real-host-transaction-id",
    "display_label": "Order label safe to show the user",
    "provenance": "orders database / order service",
    "evidence": {
      "seller": [{"source": "seller_profile", "value": "actual host value"}],
      "price": [],
      "delivery": [],
      "security": []
    }
  }]
}
```

Only send records the host has authorized for that user. Keep sensitive payment details out of `evidence`; send only fields needed for investigation. Do not send sample or synthetic records.

For model demonstrations on genuine research rows only, include `research_dataset: "olist"` or `"ieee_cis"` and provide the exact feature dictionaries in `evidence.delivery`, `evidence.price`, or `evidence.security`, respectively. Use the feature schemas under `ML/artifacts/` as the exact contract. Do not tag ordinary host transactions as research rows. Such tags enable only uncalibrated research scores; the Casino risk label stays UNKNOWN.

## Pull API contract for the optional built-in adapters

`GET /api/trust-casino/transactions?user_id=<host-user-id>` returns `{"items": [...]}`. Each item has `transaction_id`, `display_label`, `provenance`, and optional structured `evidence` keyed by `seller`, `price`, `delivery`, and `security`. Values are evidence records (for example, source name and observed value), not risk predictions. The host must filter by user authorization.

`GET /api/trust-casino/transactions/{transaction_id}?user_id=<host-user-id>` returns one item in that same format, or 404 when it is missing or not visible to the user.

`POST /api/trust-casino/dealer/answer` receives `{"message": "...", "evidence": [...], "policy": "..."}`. It returns `{"text": "...", "provider": "...", "model": "...", "evidence_references": [<risk-card-id>]}`. The host must ground answers in supplied evidence, preserve uncertainty, and must not approve transactions. Casino independently rejects references outside the current investigation.

Both APIs use the configured server-to-server Bearer token over HTTPS. The adapters only call the transaction API with GET and the Dealer API with POST. Do not put the token in frontend code or commit `.env`.

## ML artifact gate

ML artifacts are research outputs trained on Brazilian marketplace and IEEE-CIS competition data. They are not production transaction decision models. Notebook execution and model training are never part of app startup. Keep artifacts trusted, verify compatibility before loading, and keep model inference disabled until live feature mapping, calibration, security review, monitoring, and rollback are implemented.
