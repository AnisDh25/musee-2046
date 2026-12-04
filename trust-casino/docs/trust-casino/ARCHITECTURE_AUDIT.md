# Trust Casino architecture audit

## Current implementation note

This audit records the repository before the local app was created. A standalone FastAPI/HTML app now exists in this workspace with a protected transaction sync API, casino-only storage, and optional host adapters. The existing host app's source, login, transaction authority, and decision workflow are still absent, so this is not yet integrated into that host app.

## Audit scope and result

Audit date: 2026-12-03 (Africa/Lagos). Audit root: `C:\Users\Rayen\Downloads\Casino`.

This checkout contains the Trust Casino ML work and documentation. It does not contain the Casino application source, an application package manifest, database configuration, migrations, API routes, UI, app tests, Docker files, or environment configuration. The application architecture therefore remains unknown. I did not modify any other project folder.

## Existing architecture and folder structure

Observed Casino structure:

```text
Casino/
|-- .gitignore
|-- docs/trust-casino/
|-- ML/
    |-- artifacts/       three research-only bundles and manifest
    |-- data/raw/        authorized Olist and IEEE-CIS files; unchanged
    |-- data/processed/  generated intermediate data; ignored
    |-- notebooks/       notebooks 00 through 11
    |-- reports/         executed data, model, and smoke reports
    |-- src/             reusable data, feature, inference, and evaluation helpers
    |-- tests/           unittest cases for the ML helpers
```

The user executed notebooks 00–11 in their Jupyter environment. The execution shell has the Windows Python launcher but reports no installed Python interpreter, so the new unittest suite cannot be run from this shell.

## Database, authentication, and transaction workflows

No database schema, ORM, migration system, user model, authentication flow, transaction lifecycle, escrow, bank approval, delivery verification, or governance implementation is present. These areas are unknown, not absent from the user's original application.

## AI and ML architecture

The Casino checkout now contains research notebooks, reusable ML helpers, executed reports, and three exported model bundles: Olist delivery, IEEE-CIS fraud, and Olist price anomaly. Artifact inference helpers validate manifests and runtime package versions. They do not define a web service and explicitly refuse application inference when feature mapping is unavailable. Seller reliability remains a historical as-of statistical analysis, not a trained fraud classifier. No Casino application agent or LLM provider can be inspected.

## Integration points

No transaction schema or application fields are available for a compatibility mapping. IEEE-CIS features are anonymized competition features; Olist features describe historical Brazilian marketplace records. A safe live-transaction prediction mapping cannot be asserted. See [FEATURE_COMPATIBILITY.md](FEATURE_COMPATIBILITY.md).

## Files requiring modification

Application files cannot be identified until the real application source is present. Within this checkout, ML functionality lives under `ML/src/`; the notebooks and artifact metadata remain the source of research provenance. No duplicate backend or frontend has been created.

## Potential architectural conflicts

- Introducing a framework, database, auth layer, routing system, or AI provider here would be an unsupported architecture choice.
- Mapping IEEE-CIS or Olist fields to similarly named live fields without evidence would create misleading predictions.
- Research scores are not calibrated production probabilities; price anomaly scores are not fraud probabilities.
- Casino services must not update financial states or bypass existing governance.
- Raw data and model artifacts remain local and ignored by Git.

## Recommended implementation sequence

1. Make the actual Casino application source available inside this workspace.
2. Inspect its framework, data model, authentication, transaction lifecycle, AI services, APIs, and tests.
3. Complete a field-by-field feature compatibility matrix against the real transaction schema.
4. Adapt only defensibly mapped ML services to existing application conventions.
5. Design casino entities against the existing ORM and migration framework.
6. Implement backend operations, API, frontend, rewards, and achievements without changing financial state or bypassing controls.
7. Run the application's established tests and document observed results.

## Requested audit dimensions

| Dimension | Finding |
|---|---|
| Backend/frontend framework | Unknown; Casino application source absent |
| Database / ORM / migrations | Unknown; no application schema present |
| Authentication / user model | Unknown |
| Transaction / escrow / approval lifecycle | Unknown |
| Existing agents / LLM providers | Unknown in the Casino application; standalone research ML helpers are present |
| API conventions / Docker / environment config | Unknown |
| Test framework | Unknown for the application; ML unittest cases were added but not run |
| Data locations | Both requested raw folders exist; expected source files were inventoried |
# Implementation update (2026-12-04)

The audit below records the repository state before the user requested a local app scaffold. The Casino folder had no host application source, auth implementation, transaction model, or governance workflow. Following the user's instruction to create the feature here, a standalone local FastAPI scaffold now exists in `backend/` and `frontend/`, with Casino-only tables and provider boundaries. It is not integrated with an unavailable host application. See the deployment guide for provider and production requirements.

