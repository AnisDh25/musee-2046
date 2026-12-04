# Trust Casino database design

## Status

The design below predates the local implementation. Casino-only ORM tables and migrations now exist under `backend/app/models/` and `backend/alembic/`. The implementation stores a minimal user-scoped source snapshot received through the protected sync API; the host remains the source of truth and Casino cannot mutate the upstream transaction.

The following is the original logical design proposal; see the ORM models for the current schema. No user, escrow, or financial ledger is created here.

## Logical entities

| Entity | Main fields | Relationships and constraints |
|---|---|---|
| CasinoPlayerProfile | id, existing_user_id, level, experience_points, created_at, updated_at | One profile per existing user. Level and XP are progression only and do not represent money or transaction authority. |
| CasinoChipLedger | id, player_profile_id, idempotency_key, event_type, signed_chip_delta, reason_code, investigation_id, created_at | Append-only. Unique idempotency key within the documented user/event scope. Balance is derived from ledger entries; never trust a frontend balance. Chips cannot be redeemed, transferred, purchased, or applied to financial transactions. |
| CasinoInvestigation | id, player_profile_id, existing_transaction_id, status, created_at, updated_at, completed_at | Belongs to an existing user and existing transaction. Ownership is checked on every read and mutation. Transaction lifecycle and financial columns are not modified by casino services. |
| CasinoRouletteSpin | id, investigation_id, player_profile_id, idempotency_key, outcome_category, configuration_version, created_at | Outcome generated and persisted by the backend using secure randomness. Unique idempotency key prevents repeat issuance. Roulette outcome is independent of risk scores and transaction decisions. |
| CasinoRiskCard | id, investigation_id, card_type, risk_level, evidence_json, explanation, provenance, model_version, score_type, score_value, generated_at | Evidence is traceable to structured source records and model version. UNKNOWN is distinct from LOW. Confidence is stored only when justified and validated. |
| CasinoDealerMessage | id, investigation_id, sender_type, body, context_references_json, provider, model, created_at | Context references identify evidence available to the assistant. Messages cannot authorize transactions or change governance state. |
| CasinoAchievement | id, code, title, description, rule_version, active | Unique stable achievement code. Unlock rules are versioned and evaluated server-side. |
| CasinoPlayerAchievement | id, player_profile_id, achievement_id, progress, unlocked_at, source_event_id | Unique player/achievement pair. Progress changes only from validated backend events. |
| CasinoEvent | id, player_profile_id, investigation_id, event_type, idempotency_key, payload_json, created_at | Append-only audit trail for investigation, spin, card review, completion, and reward events. Restrict payloads to non-sensitive provenance and state transitions. |

Use the existing user and transaction primary-key types and relationships. Do not duplicate transaction PII into casino rows. Store only the minimum evidence references needed to reconstruct an investigation.

## Invariants

- A player's identity comes from the authenticated server context, never a client-supplied user ID.
- Every investigation and subordinate record is ownership-checked.
- Chip balance is the sum of committed ledger deltas.
- Reward issuance, idempotency record, event record, and progression update occur atomically.
- A database uniqueness constraint is the final defense against duplicate rewards under concurrent requests.
- Roulette can select an optional investigation category but cannot approve, reject, or reprioritize a transaction.
- Cards preserve provenance and distinguish missing evidence from evidence of low risk.
- Casino writes never alter payment, escrow, bank approval, fulfillment, or verification state.
- Virtual chips have no monetary value and cannot be transferred or redeemed.

## Idempotent reward transaction

Within one database transaction: validate the authenticated user and eligible event; acquire the relevant player/event lock or perform an equivalent concurrency-safe insert; insert the unique event/idempotency record; insert one append-only chip-ledger delta; update non-financial progression; commit. If the uniqueness constraint conflicts, return the existing result without issuing another reward.

## Indexes and checks to adapt

- Unique index on player profile's existing user foreign key.
- Unique scoped index on chip-ledger idempotency key.
- Indexes on investigation (player_profile_id, created_at) and (existing_transaction_id, created_at).
- Unique scoped index on roulette-spin idempotency key.
- Index on risk cards (investigation_id, generated_at).
- Unique index on player achievement (player_profile_id, achievement_id).
- Unique scoped event idempotency key and index on (player_profile_id, created_at).
- Check constraints for nonnegative XP/level, documented statuses, supported card types, and positive configuration versions where supported by the existing database.

## Migration plan after application audit

1. Reuse existing user and transaction tables; verify cascade behavior and key types.
2. Add casino-only tables through the application's migration tool.
3. Add uniqueness, foreign-key, status, and lookup indexes.
4. Seed achievement/configuration definitions through a reversible or idempotent migration.
5. Verify migrations and reward concurrency with the application's established database test setup.
6. Keep every casino integration behind the existing transaction governance boundary.
