"""Authenticated Casino API; upstream records are snapshots and never mutated here."""

import hmac

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.core.security import get_current_user_id, issue_identity_token
from backend.app.db.session import get_db
from backend.app.models import (CasinoEvent, CasinoInvestigation, CasinoRiskCard,
                                CasinoRouletteSpin, CasinoSourceTransaction, ChipLedgerEntry, DealerMessage)
from backend.app.schemas.casino import (AchievementOut, APIStatus, CardReviewRequest,
    DealerMessageRequest, DealerReply, MissingEvidenceRequest, InvestigationCreate, InvestigationList,
    InvestigationOut, LedgerEntryOut, ModelAvailability, PlayerDashboard,
    RiskCardOut, RouletteSpinOut, RouletteSpinRequest, SourceTransactionSync, TransactionItem, TransactionList)
from backend.app.services import casino
from backend.app.services.transactions import UnconfiguredTransactionProvider
from backend.app.services.synced_transactions import SyncedTransactionProvider

router = APIRouter(prefix="/api")


def _profile(db: Session = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    return casino.get_or_create_profile(db, user_id)


def _transaction_provider(request: Request, db: Session):
    provider = getattr(request.app.state, "transaction_provider", None)
    if getattr(provider, "configured", False):
        return provider
    if settings.source_api_token:
        return SyncedTransactionProvider(db)
    return UnconfiguredTransactionProvider()


@router.post("/auth/dev-token")
def development_token():
    if settings.app_env != "development" or not settings.enable_dev_auth:
        raise HTTPException(status_code=404, detail="Not found.")
    try:
        token = issue_identity_token(settings.dev_user_id)
    except (RuntimeError, ValueError) as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    return {"access_token": token, "token_type": "bearer", "expires_in": 3600,
            "warning": "Development only. This endpoint is disabled outside APP_ENV=development."}


@router.post("/source/transactions/sync")
def sync_source_transactions(payload: SourceTransactionSync,
                             source_key: str | None = Header(default=None, alias="X-Trust-Casino-Source-Key"),
                             db: Session = Depends(get_db)):
    configured_key = settings.source_api_token
    if not configured_key:
        raise HTTPException(status_code=503, detail={"status": "FEATURE_MAPPING_UNAVAILABLE",
            "message": "Set TRUST_CASINO_SOURCE_API_TOKEN before enabling source synchronization."})
    if source_key is None or not hmac.compare_digest(source_key, configured_key):
        raise HTTPException(status_code=401, detail="Valid source API key required.")
    identities = [(item.user_id, item.transaction_id) for item in payload.items]
    if len(set(identities)) != len(identities):
        raise HTTPException(status_code=422, detail="Each user and transaction pair must appear only once per sync batch.")
    created = updated = 0
    try:
        for item in payload.items:
            row = db.query(CasinoSourceTransaction).filter_by(
                owner_user_id=item.user_id, transaction_id=item.transaction_id).one_or_none()
            if row is None:
                row = CasinoSourceTransaction(owner_user_id=item.user_id,
                    transaction_id=item.transaction_id, display_label=item.display_label,
                    evidence=item.evidence, provenance=item.provenance,
                    research_dataset=item.research_dataset)
                db.add(row)
                created += 1
            else:
                row.display_label = item.display_label
                row.evidence = item.evidence
                row.provenance = item.provenance
                row.research_dataset = item.research_dataset
                updated += 1
        db.commit()
    except Exception:
        db.rollback()
        raise
    return {"status": "MODEL_READY", "created": created, "updated": updated,
            "records_received": len(payload.items)}


@router.get("/transactions", response_model=TransactionList)
def list_transactions(request: Request, db: Session = Depends(get_db),
                      user_id: str = Depends(get_current_user_id)):
    provider = _transaction_provider(request, db)
    items = provider.list_visible(user_id)
    configured_provider = getattr(request.app.state, "transaction_provider", None)
    source_status = ("MODEL_READY" if settings.source_api_token or
                     getattr(configured_provider, "configured", False) else "FEATURE_MAPPING_UNAVAILABLE")
    return {"status": source_status, "items":[TransactionItem(
        transaction_id=item.transaction_id, display_label=item.display_label,
        provenance=item.provenance) for item in items]}


@router.get("/roulette/config")
def roulette_config():
    return {"configuration_version": 1, "categories": list(casino.ROULETTE_CATEGORIES),
            "decision_effect": "none", "server_generated": True}


@router.get("/player/dashboard", response_model=PlayerDashboard)
def player_dashboard(profile=Depends(_profile), db: Session = Depends(get_db)):
    return casino.dashboard(db, profile)


@router.get("/investigations", response_model=InvestigationList)
def list_investigations(profile=Depends(_profile), db: Session = Depends(get_db),
                        limit: int = 25, before: str | None = None):
    limit = max(1, min(limit, 100))
    query = db.query(CasinoInvestigation).filter_by(player_profile_id=profile.id)
    if before:
        query = query.filter(CasinoInvestigation.id < before)
    items = query.order_by(CasinoInvestigation.created_at.desc(), CasinoInvestigation.id.desc()).limit(limit + 1).all()
    next_cursor = items[limit - 1].id if len(items) > limit else None
    return {"items": items[:limit], "next_cursor": next_cursor}


@router.post("/investigations", response_model=InvestigationOut, status_code=status.HTTP_201_CREATED)
def create_investigation(payload: InvestigationCreate, request: Request,
                         profile=Depends(_profile), db: Session = Depends(get_db)):
    provider = _transaction_provider(request, db)
    return casino.create_investigation(db, profile, payload.transaction_id, provider)


@router.get("/investigations/{investigation_id}", response_model=InvestigationOut)
def get_investigation(investigation_id: str, profile=Depends(_profile), db: Session = Depends(get_db)):
    return casino.owned_investigation(db, profile, investigation_id)


@router.get("/investigations/{investigation_id}/report")
def investigation_report(investigation_id: str, profile=Depends(_profile), db: Session = Depends(get_db)):
    investigation = casino.owned_investigation(db, profile, investigation_id)
    cards = db.query(CasinoRiskCard).filter_by(investigation_id=investigation.id).order_by(CasinoRiskCard.id).all()
    return {"investigation_id": investigation.id, "status": investigation.status,
            "transaction_reference": investigation.external_transaction_id,
            "cards": [RiskCardOut.model_validate(card).model_dump(mode="json") for card in cards],
            "decision_authority": "existing application workflow only"}


@router.get("/investigations/{investigation_id}/cards", response_model=list[RiskCardOut])
def get_cards(investigation_id: str, profile=Depends(_profile), db: Session = Depends(get_db)):
    investigation = casino.owned_investigation(db, profile, investigation_id)
    return db.query(CasinoRiskCard).filter_by(investigation_id=investigation.id).order_by(CasinoRiskCard.id).all()


@router.post("/investigations/{investigation_id}/cards/review", response_model=APIStatus)
def mark_card_reviewed(investigation_id: str, payload: CardReviewRequest,
                       profile=Depends(_profile), db: Session = Depends(get_db)):
    result = casino.review_card(db, profile, investigation_id, payload.card_id)
    return {"status": "MODEL_READY", "message": "Card review recorded." if not result["replayed"] else "Card was already reviewed."}


@router.post("/investigations/{investigation_id}/missing-evidence", response_model=APIStatus)
def report_missing_evidence(investigation_id: str, payload: MissingEvidenceRequest,
                            profile=Depends(_profile), db: Session = Depends(get_db)):
    result = casino.identify_missing_evidence(db, profile, investigation_id, payload.card_id,
                                              payload.missing_source)
    return {"status": "MODEL_READY", "message": "Missing source recorded; +10 virtual Trust Chips." if not result["replayed"] else "This missing source was already recorded."}


@router.post("/investigations/{investigation_id}/complete", response_model=InvestigationOut)
def complete_investigation(investigation_id: str, profile=Depends(_profile), db: Session = Depends(get_db)):
    return casino.complete_investigation(db, profile, investigation_id)


@router.post("/investigations/{investigation_id}/analysis")
def request_additional_analysis(investigation_id: str, request: Request,
                                profile=Depends(_profile), db: Session = Depends(get_db)):
    from ML.src.schemas import InferenceStatus

    investigation = casino.owned_investigation(db, profile, investigation_id)
    snapshot = investigation.source_snapshot or {}
    dataset = snapshot.get("research_dataset")
    features = snapshot.get("research_features") or {}
    services = getattr(request.app.state, "ml_services", {})
    specs = (
        ("olist_delivery", "DELIVERY", "olist", "delivery",
         "uncalibrated_late_delivery_score"),
        ("olist_price_anomaly", "PRICE", "olist", "price",
         "isolation_forest_anomaly_score_not_probability"),
        ("ieee_cis_fraud", "SECURITY", "ieee_cis", "security",
         "uncalibrated_research_score"),
    )
    results = []
    for model_name, card_type, required_dataset, input_key, score_type in specs:
        service = services.get(model_name)
        if service is None:
            result = {"status": "MODEL_UNAVAILABLE", "model_name": model_name,
                      "message": "The local model bundle or runtime is unavailable."}
        elif dataset != required_dataset:
            result = {"status": InferenceStatus.FEATURE_MAPPING_UNAVAILABLE.value,
                      "model_name": model_name, "model_version": getattr(service.bundle, "metadata", {}).get("model_version") if service.bundle else None,
                      "message": f"This research model requires an explicitly tagged {required_dataset} feature record."}
        elif not isinstance(features.get(input_key), dict):
            result = {"status": InferenceStatus.FEATURE_MAPPING_UNAVAILABLE.value,
                      "model_name": model_name, "message": f"No structured {input_key} model inputs were supplied."}
        else:
            outcome = service.predict_research(features[input_key]).to_dict()
            result = outcome
            if outcome["status"] == InferenceStatus.MODEL_READY.value:
                card = db.query(CasinoRiskCard).filter_by(
                    investigation_id=investigation.id, card_type=card_type).one_or_none()
                if card:
                    card.score_value = outcome["score"]
                    card.score_type = outcome.get("evidence", {}).get("score_type", score_type)
                    card.model_version = outcome.get("model_version")
                    card.provenance = {**(card.provenance or {}),
                        "research_inference": {"model": model_name,
                            "model_version": outcome.get("model_version"),
                            "dataset": required_dataset, "research_only": True,
                            "output_evidence": outcome.get("evidence", {})}}
                    card.explanation = ("Research-only model score from the tagged dataset. "
                        "It is uncalibrated for live transactions and does not set a risk level or decision.")
        result["card_type"] = card_type
        results.append(result)
    db.commit()
    scored = any(item.get("status") == InferenceStatus.MODEL_READY.value for item in results)
    return {"status": "MODEL_READY" if scored else "FEATURE_MAPPING_UNAVAILABLE",
            "message": "Research scores were added to compatible cards; risk levels remain unchanged." if scored else
                       "No compatible, dataset-tagged research feature record was available. No score was created.",
            "research_only": True, "decision_effect": "none", "results": results}


@router.post("/investigations/{investigation_id}/roulette/spin", response_model=RouletteSpinOut)
def spin(investigation_id: str, payload: RouletteSpinRequest,
         profile=Depends(_profile), db: Session = Depends(get_db)):
    result, replayed = casino.spin_roulette(db, profile, investigation_id, payload.idempotency_key)
    return {"outcome_category": result.outcome_category,
            "configuration_version": result.configuration_version,
            "created_at": result.created_at, "replayed": replayed}


@router.get("/investigations/{investigation_id}/roulette/history", response_model=list[RouletteSpinOut])
def roulette_history(investigation_id: str, profile=Depends(_profile), db: Session = Depends(get_db)):
    casino.owned_investigation(db, profile, investigation_id)
    return db.query(CasinoRouletteSpin).filter_by(player_profile_id=profile.id,
        investigation_id=investigation_id).order_by(CasinoRouletteSpin.created_at.desc()).all()


@router.get("/investigations/{investigation_id}/dealer", response_model=list[DealerReply])
def dealer_history(investigation_id: str, profile=Depends(_profile), db: Session = Depends(get_db)):
    casino.owned_investigation(db, profile, investigation_id)
    messages = db.query(DealerMessage).filter_by(investigation_id=investigation_id).order_by(DealerMessage.created_at).all()
    return [{"status": "MODEL_READY", "message": item.body, "provider": item.provider,
             "evidence_references": item.context_references, "sender_type": item.sender_type}
            for item in messages]


@router.post("/investigations/{investigation_id}/dealer", response_model=DealerReply)
def dealer_message(investigation_id: str, payload: DealerMessageRequest,
                   request: Request, profile=Depends(_profile), db: Session = Depends(get_db)):
    investigation = casino.owned_investigation(db, profile, investigation_id)
    provider = getattr(request.app.state, "dealer_provider", None)
    if not getattr(provider, "configured", False):
        raise HTTPException(status_code=503, detail={"status": "MODEL_UNAVAILABLE",
            "message": "No evidence-grounded Dealer provider is configured. Review the source cards instead."})
    cards = db.query(CasinoRiskCard).filter_by(investigation_id=investigation.id).order_by(CasinoRiskCard.id).all()
    evidence = [{"card_id": card.id, "card_type": card.card_type, "risk_level": card.risk_level,
                 "evidence": card.evidence, "explanation": card.explanation,
                 "provenance": card.provenance, "model_version": card.model_version,
                 "score_type": card.score_type, "score_value": card.score_value}
                for card in cards]
    db.add(DealerMessage(investigation_id=investigation.id, sender_type="USER", body=payload.message))
    try:
        answer = provider.answer(message=payload.message, evidence=evidence)
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail={"status": "MODEL_UNAVAILABLE",
            "message": "The Dealer provider could not answer this request."}) from exc
    allowed_ids = {card.id for card in cards}
    references = set(answer.evidence_references)
    if not references.issubset(allowed_ids):
        db.rollback()
        raise HTTPException(status_code=502, detail={"status": "PREDICTION_FAILED",
            "message": "The Dealer returned a reference outside this investigation."})
    db.add(DealerMessage(investigation_id=investigation.id, sender_type="DEALER", body=answer.text,
        context_references=sorted(references), provider=answer.provider, model=answer.model))
    db.commit()
    return {"status": "MODEL_READY", "message": answer.text, "provider": answer.provider,
            "evidence_references": sorted(references), "sender_type": "DEALER"}


@router.get("/rewards/ledger", response_model=list[LedgerEntryOut])
def reward_ledger(profile=Depends(_profile), db: Session = Depends(get_db), limit: int = 50):
    limit = max(1, min(limit, 100))
    return db.query(ChipLedgerEntry).filter_by(player_profile_id=profile.id).order_by(
        ChipLedgerEntry.created_at.desc()).limit(limit).all()


@router.get("/rewards/balance")
def reward_balance(profile=Depends(_profile), db: Session = Depends(get_db)):
    return {"trust_chips": casino.dashboard(db, profile)["trust_chips"],
            "monetary_value": 0, "transferable": False, "redeemable": False}


@router.get("/achievements", response_model=list[AchievementOut])
def get_achievements(profile=Depends(_profile), db: Session = Depends(get_db)):
    return casino.achievements(db, profile)


@router.get("/ml/availability", response_model=ModelAvailability)
def ml_availability(request: Request, user_id: str = Depends(get_current_user_id)):
    from ML.src.schemas import InferenceStatus
    results = {}
    model_services = getattr(request.app.state, "ml_services", {})
    for name, output_type in (("olist_delivery", "uncalibrated late-delivery research score"),
                              ("ieee_cis_fraud", "uncalibrated IEEE-CIS research score"),
                              ("olist_price_anomaly", "anomaly score, not a probability")):
        service = model_services.get(name) if isinstance(model_services, dict) else None
        availability = service.availability.to_dict() if service is not None else {
            "status": InferenceStatus.MODEL_UNAVAILABLE.value, "model_name": name}
        results[name] = {**availability, "production_eligible": False,
            "application_inference_enabled": False, "research_inference_enabled": availability["status"] == "MODEL_READY",
            "output_interpretation": output_type}
    return {"models": results}
