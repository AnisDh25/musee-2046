"""Casino workflows with ownership checks, ledger rewards, and idempotency."""

from datetime import datetime, timezone
import secrets

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.models import (Achievement, CasinoEvent, CasinoInvestigation,
    CasinoPlayerAchievement, CasinoPlayerProfile, CasinoRiskCard, CasinoRouletteSpin,
    ChipLedgerEntry)
from backend.app.services.transactions import TransactionProvider

ROULETTE_CATEGORIES = (
    "SELLER_TRUST", "PRICE_DETECTIVE", "DELIVERY_RISK", "PRODUCT_AUTHENTICITY",
    "PAYMENT_SECURITY", "HIDDEN_THREAT", "JACKPOT_INVESTIGATION",
)
CARD_TYPES = ("SELLER", "PRICE", "DELIVERY", "SECURITY")
MISSING_EVIDENCE_SOURCES = {
    "SELLER": "seller_history",
    "PRICE": "comparable_price_data",
    "DELIVERY": "carrier_tracking",
    "SECURITY": "payment_verification_data",
}
ACHIEVEMENTS = (
    ("FIRST_HAND", "Première enquête", "Terminez votre premier examen des preuves."),
    ("RISK_DETECTIVE", "Détective des risques", "Examinez les quatre cartes de preuves."),
    ("EVIDENCE_HUNTER", "Chasseur de preuves", "Repérez une source de preuve manquante."),
    ("TRUST_GUARDIAN", "Gardien de la confiance", "Terminez une transaction vérifiée."),
    ("MASTER_DEALER", "Maître d’enquête", "Terminez dix enquêtes."),
    ("JACKPOT_INVESTIGATOR", "Enquête jackpot", "Terminez une enquête choisie par la roulette des risques."),
)


def get_or_create_profile(db: Session, user_id: str) -> CasinoPlayerProfile:
    profile = db.query(CasinoPlayerProfile).filter_by(user_id=user_id).one_or_none()
    if profile:
        return profile
    profile = CasinoPlayerProfile(user_id=user_id)
    db.add(profile)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        profile = db.query(CasinoPlayerProfile).filter_by(user_id=user_id).one()
    else:
        db.refresh(profile)
    return profile


def seed_achievements(db: Session) -> None:
    for code, title, description in ACHIEVEMENTS:
        existing = db.query(Achievement).filter_by(code=code).first()
        if existing is None:
            db.add(Achievement(code=code, title=title, description=description, rule_version=1))
        else:
            existing.title = title
            existing.description = description
    db.commit()


def owned_investigation(db: Session, profile: CasinoPlayerProfile, investigation_id: str) -> CasinoInvestigation:
    investigation = db.query(CasinoInvestigation).filter_by(
        id=investigation_id, player_profile_id=profile.id).one_or_none()
    if not investigation:
        raise HTTPException(status_code=404, detail="Investigation not found.")
    return investigation


def _record_event(db: Session, profile: CasinoPlayerProfile, event_type: str,
                  investigation_id: str | None, key: str, metadata: dict | None = None) -> CasinoEvent:
    existing = db.query(CasinoEvent).filter_by(idempotency_key=key).one_or_none()
    if existing:
        return existing
    event = CasinoEvent(player_profile_id=profile.id, investigation_id=investigation_id,
                        event_type=event_type, idempotency_key=key, event_metadata=metadata or {})
    db.add(event)
    db.flush()
    return event


def _award(db: Session, profile: CasinoPlayerProfile, *, key: str, amount: int,
           event_type: str, reason: str, investigation_id: str | None) -> ChipLedgerEntry | None:
    existing = db.query(ChipLedgerEntry).filter_by(idempotency_key=key).one_or_none()
    if existing:
        return existing
    db.add(ChipLedgerEntry(player_profile_id=profile.id, idempotency_key=key,
        event_type=event_type, chip_delta=amount, reason_code=reason,
        investigation_id=investigation_id))
    profile.experience_points += amount
    profile.level = 1 + profile.experience_points // 100
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        return None
    return db.query(ChipLedgerEntry).filter_by(idempotency_key=key).one()


def _unlock(db: Session, profile: CasinoPlayerProfile, code: str,
            source_event_id: int | None = None, progress: int = 1) -> None:
    achievement = db.query(Achievement).filter_by(code=code, active=True).one_or_none()
    if not achievement:
        return
    progress_row = db.query(CasinoPlayerAchievement).filter_by(
        player_profile_id=profile.id, achievement_id=achievement.id).one_or_none()
    if progress_row:
        progress_row.progress = max(progress_row.progress, progress)
        if not progress_row.unlocked_at:
            progress_row.unlocked_at = datetime.now(timezone.utc)
            progress_row.source_event_id = source_event_id
    else:
        db.add(CasinoPlayerAchievement(player_profile_id=profile.id,
            achievement_id=achievement.id, progress=progress,
            unlocked_at=datetime.now(timezone.utc), source_event_id=source_event_id))


def create_investigation(db: Session, profile: CasinoPlayerProfile, transaction_id: str,
                         provider: TransactionProvider) -> CasinoInvestigation:
    if not getattr(provider, "configured", False):
        raise HTTPException(status_code=503, detail={"status": "FEATURE_MAPPING_UNAVAILABLE",
            "message": "The Casino folder has no host transaction adapter. No transaction was fabricated."})
    transaction = provider.get_visible(profile.user_id, transaction_id)
    if transaction is None:
        raise HTTPException(status_code=404, detail="Transaction is not available to this player.")
    investigation = CasinoInvestigation(player_profile_id=profile.id,
        external_transaction_id=transaction.transaction_id,
        source_snapshot={"provenance": transaction.provenance,
                         "research_dataset": transaction.research_dataset,
                         "research_features": transaction.evidence})
    db.add(investigation)
    db.flush()
    _record_event(db, profile, "INVESTIGATION_CREATED", investigation.id,
                  f"investigation-created:{investigation.id}")
    for card_type in CARD_TYPES:
        card_evidence = transaction.evidence.get(card_type.lower(), [])
        if not isinstance(card_evidence, (list, dict)):
            card_evidence = []
        db.add(CasinoRiskCard(investigation_id=investigation.id, card_type=card_type,
            risk_level="UNKNOWN", evidence=card_evidence,
            explanation=("Source evidence is available for review; no validated model score is connected."
                         if card_evidence else "This evidence is unavailable until the host application supplies it."),
            provenance={"transaction_source": transaction.provenance,
                        "model_status": "FEATURE_MAPPING_UNAVAILABLE"}))
    db.commit()
    db.refresh(investigation)
    return investigation


def spin_roulette(db: Session, profile: CasinoPlayerProfile, investigation_id: str,
                  idempotency_key: str) -> tuple[CasinoRouletteSpin, bool]:
    owned_investigation(db, profile, investigation_id)
    existing = db.query(CasinoRouletteSpin).filter_by(
        player_profile_id=profile.id, idempotency_key=idempotency_key).one_or_none()
    if existing:
        return existing, True
    spin = CasinoRouletteSpin(investigation_id=investigation_id,
        player_profile_id=profile.id, idempotency_key=idempotency_key,
        outcome_category=secrets.choice(ROULETTE_CATEGORIES), configuration_version=1)
    db.add(spin)
    try:
        db.flush()
        _record_event(db, profile, "ROULETTE_SPUN", investigation_id,
            f"roulette:{profile.id}:{idempotency_key}", {"outcome": spin.outcome_category})
        db.commit()
    except IntegrityError:
        db.rollback()
        existing = db.query(CasinoRouletteSpin).filter_by(
            player_profile_id=profile.id, idempotency_key=idempotency_key).one_or_none()
        if existing:
            return existing, True
        raise HTTPException(status_code=409, detail="Roulette request conflicted; retry with the same idempotency key.")
    db.refresh(spin)
    return spin, False


def review_card(db: Session, profile: CasinoPlayerProfile, investigation_id: str,
                card_id: int) -> dict:
    investigation = owned_investigation(db, profile, investigation_id)
    card = db.query(CasinoRiskCard).filter_by(id=card_id, investigation_id=investigation.id).one_or_none()
    if not card:
        raise HTTPException(status_code=404, detail="Risk card not found.")
    key = f"card-reviewed:{profile.id}:{card.id}"
    existed = db.query(CasinoEvent).filter_by(idempotency_key=key).one_or_none()
    if existed:
        return {"reviewed": True, "reward_issued": False, "replayed": True}
    event = _record_event(db, profile, "RISK_CARD_REVIEWED", investigation.id, key,
                          {"card_id": card.id, "card_type": card.card_type})
    reviewed_count = db.query(CasinoEvent).filter_by(
        player_profile_id=profile.id, investigation_id=investigation.id,
        event_type="RISK_CARD_REVIEWED").count()
    reward_issued = False
    if reviewed_count >= 4:
        ledger = _award(db, profile, key=f"four-cards:{profile.id}:{investigation.id}",
            amount=15, event_type="RISK_CARDS_REVIEWED", reason="FOUR_RISK_CARDS_REVIEWED",
            investigation_id=investigation.id)
        reward_issued = ledger is not None
        _unlock(db, profile, "RISK_DETECTIVE", event.id, progress=4)
    db.commit()
    return {"reviewed": True, "reward_issued": reward_issued, "replayed": False}


def identify_missing_evidence(db: Session, profile: CasinoPlayerProfile, investigation_id: str,
                              card_id: int, missing_source: str) -> dict:
    investigation = owned_investigation(db, profile, investigation_id)
    card = db.query(CasinoRiskCard).filter_by(id=card_id, investigation_id=investigation.id).one_or_none()
    if not card:
        raise HTTPException(status_code=404, detail="Risk card not found.")
    if card.risk_level != "UNKNOWN" or card.evidence:
        raise HTTPException(status_code=409, detail="Missing evidence can only be recorded for an UNKNOWN card with no evidence.")
    source = missing_source.strip()
    if source != MISSING_EVIDENCE_SOURCES.get(card.card_type):
        raise HTTPException(status_code=422, detail="Choose a missing source that matches this risk card.")
    key = f"missing-evidence:{profile.id}:{card.id}"
    prior = db.query(CasinoEvent).filter_by(idempotency_key=key).one_or_none()
    if prior:
        return {"reward_issued": False, "replayed": True}
    event = _record_event(db, profile, "MISSING_EVIDENCE_IDENTIFIED", investigation.id, key,
                          {"card_id": card.id, "card_type": card.card_type, "missing_source": source})
    _award(db, profile, key=f"{key}:reward", amount=10,
           event_type="MISSING_EVIDENCE_IDENTIFIED", reason="MISSING_EVIDENCE_CORRECTLY_IDENTIFIED",
           investigation_id=investigation.id)
    _unlock(db, profile, "EVIDENCE_HUNTER", event.id)
    db.commit()
    return {"reward_issued": True, "replayed": False}


def complete_investigation(db: Session, profile: CasinoPlayerProfile,
                           investigation_id: str) -> CasinoInvestigation:
    investigation = owned_investigation(db, profile, investigation_id)
    reviewed_count = db.query(CasinoEvent).filter_by(
        player_profile_id=profile.id, investigation_id=investigation.id,
        event_type="RISK_CARD_REVIEWED").count()
    if reviewed_count < len(CARD_TYPES):
        raise HTTPException(status_code=409, detail="Review all four risk cards before completing this investigation.")
    if investigation.status == "COMPLETED":
        return investigation
    investigation.status = "COMPLETED"
    investigation.completed_at = datetime.now(timezone.utc)
    event = _record_event(db, profile, "INVESTIGATION_COMPLETED", investigation.id,
                          f"investigation-completed:{profile.id}:{investigation.id}")
    _award(db, profile, key=f"completed:{profile.id}:{investigation.id}", amount=20,
        event_type="INVESTIGATION_COMPLETED", reason="INVESTIGATION_COMPLETED",
        investigation_id=investigation.id)
    completed_count = db.query(CasinoInvestigation).filter_by(
        player_profile_id=profile.id, status="COMPLETED").count()
    if completed_count == 1:
        _unlock(db, profile, "FIRST_HAND", event.id)
    if completed_count >= 10:
        _unlock(db, profile, "MASTER_DEALER", event.id, progress=completed_count)
    jackpot = db.query(CasinoRouletteSpin).filter_by(
        player_profile_id=profile.id, investigation_id=investigation.id,
        outcome_category="JACKPOT_INVESTIGATION").first()
    if jackpot:
        _unlock(db, profile, "JACKPOT_INVESTIGATOR", event.id)
    db.commit()
    db.refresh(investigation)
    return investigation


def dashboard(db: Session, profile: CasinoPlayerProfile) -> dict:
    balance = db.query(func.coalesce(func.sum(ChipLedgerEntry.chip_delta), 0)).filter_by(
        player_profile_id=profile.id).scalar()
    active = db.query(CasinoInvestigation).filter(
        CasinoInvestigation.player_profile_id == profile.id,
        CasinoInvestigation.status.in_(["OPEN", "IN_PROGRESS"])).count()
    completed = db.query(CasinoInvestigation).filter_by(
        player_profile_id=profile.id, status="COMPLETED").count()
    unlocked = db.query(CasinoPlayerAchievement).filter_by(
        player_profile_id=profile.id).filter(CasinoPlayerAchievement.unlocked_at.is_not(None)).count()
    return {"level": profile.level, "experience_points": profile.experience_points,
            "trust_chips": int(balance or 0), "active_investigations": active,
            "completed_investigations": completed, "achievements_unlocked": unlocked}


def achievements(db: Session, profile: CasinoPlayerProfile) -> list[dict]:
    definitions = db.query(Achievement).filter_by(active=True).order_by(Achievement.id).all()
    earned = {row.achievement_id: row for row in db.query(CasinoPlayerAchievement).filter_by(
        player_profile_id=profile.id).all()}
    return [{"code": item.code, "title": item.title, "description": item.description,
             "progress": earned[item.id].progress if item.id in earned else 0,
             "unlocked": bool(item.id in earned and earned[item.id].unlocked_at),
             "unlocked_at": earned[item.id].unlocked_at if item.id in earned else None}
            for item in definitions]
