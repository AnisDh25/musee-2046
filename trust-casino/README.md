# TRUST CASINO

**Bet on Trust. Never on Your Money.**

This checkout now contains a locally runnable Trust Casino application scaffold alongside the existing ML research workspace. The initial repository audit found no host application backend, authentication, transaction database, or governance workflow in this folder, so the app uses an isolated Casino schema and explicit provider adapters. It does not create or simulate financial transactions.

## Run locally (Windows PowerShell)

```powershell
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt -r ML/requirements.txt
python run.py
```

Open http://127.0.0.1:8000. Local development authentication is enabled by the generated ignored `.env`; the development token endpoint is disabled outside development. For a fresh checkout, copy `.env.example` to `.env` and set a random `TRUST_CASINO_AUTH_SECRET` of at least 32 bytes. Do not commit `.env`.

For migration-based setup, run `alembic upgrade head` before starting the app with `TRUST_CASINO_AUTO_CREATE_SCHEMA=false`.

To try the trained research models before connecting a host application, run `python scripts/load_research_examples.py` in development. It syncs two real dataset rows (one Olist, one unlabeled IEEE-CIS) marked as research examples; it does not create synthetic transactions. Then refresh the lobby, investigate either example, and click **Run compatible research models**.

## Integration status

- A protected sync endpoint at `POST /api/source/transactions/sync` accepts real transaction snapshots from the host app. Its server-to-server key is `TRUST_CASINO_SOURCE_API_TOKEN` in `.env`.
- Built-in read-only HTTP adapters are also in `backend/app/integrations/host_transactions.py` and `host_dealer.py` if the host app exposes those APIs instead of pushing data.
- The transaction list stays empty until real records are synced or a real host API is configured. Evidence is shown on its matching card; model scores remain UNKNOWN unless a validated model is connected.
- The three notebook bundles load locally. “Run compatible research models” scores only records explicitly tagged as Olist or IEEE-CIS and carrying the exact artifact features; these uncalibrated research scores never change risk levels.
- Dealer requests stay unavailable until an evidence-grounded host API is configured. Answers are restricted to references from that player's risk cards.
- Authentication currently uses a development-only token. Connect the host application's identity provider before deployment.
- Casino stores only minimal, user-scoped transaction snapshots received from the host sync API, alongside Casino profiles, investigations, risk cards, roulette events, Dealer conversation, achievements, and the virtual-chip ledger. The host remains the transaction system of record; Casino cannot change a source transaction.
- Roulette outcomes never alter scores or decisions. Chips have no monetary value. Only the existing host workflow can make transaction decisions.
- ML artifacts remain research-only; live feature mapping and production inference are disabled.

## ML workspace

See [ML/README.md](ML/README.md) for dataset validation, notebooks, model artifacts, and research limitations. Raw datasets remain unchanged and local artifacts/data are excluded from Git.

## Project documentation

- [Architecture audit](docs/trust-casino/ARCHITECTURE_AUDIT.md)
- [Implementation plan](docs/trust-casino/IMPLEMENTATION_PLAN.md)
- [Feature compatibility](docs/trust-casino/FEATURE_COMPATIBILITY.md)
- [Database design](docs/trust-casino/DATABASE_DESIGN.md)
- [API documentation](docs/trust-casino/API_DOCUMENTATION.md)
- [ML integration status](docs/trust-casino/ML_INTEGRATION.md)
- [Deployment guide](docs/trust-casino/DEPLOYMENT_GUIDE.md)
- [Testing report](docs/trust-casino/TESTING_REPORT.md)
