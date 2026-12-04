"""Casino persistence plus minimal, user-scoped read-only source snapshots."""

from datetime import datetime, timezone
import uuid

from sqlalchemy import (CheckConstraint, DateTime, Float, ForeignKey, Index, Integer,
                        JSON, String, Text, UniqueConstraint)
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.db.base import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class CasinoPlayerProfile(Base):
    __tablename__ = "casino_player_profiles"
    __table_args__ = (CheckConstraint("level >= 1", name="ck_casino_profile_level"),
                      CheckConstraint("experience_points >= 0", name="ck_casino_profile_xp"))

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[str] = mapped_column(String(160), nullable=False, unique=True, index=True)
    level: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    experience_points: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow,
                                                 onupdate=utcnow, nullable=False)


class CasinoSourceTransaction(Base):
    """Minimal read-only snapshot synchronized by the host application API."""
    __tablename__ = "casino_source_transactions"
    __table_args__ = (
        UniqueConstraint("owner_user_id", "transaction_id", name="uq_casino_source_owner_transaction"),
        Index("ix_casino_source_owner_synced", "owner_user_id", "synced_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    owner_user_id: Mapped[str] = mapped_column(String(160), nullable=False)
    transaction_id: Mapped[str] = mapped_column(String(200), nullable=False)
    display_label: Mapped[str] = mapped_column(String(240), nullable=False)
    evidence: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    provenance: Mapped[str] = mapped_column(String(300), nullable=False)
    research_dataset: Mapped[str | None] = mapped_column(String(24))
    synced_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow,
                                                onupdate=utcnow, nullable=False)


class CasinoInvestigation(Base):
    __tablename__ = "casino_investigations"
    __table_args__ = (
        CheckConstraint("status IN ('OPEN','IN_PROGRESS','COMPLETED','CANCELLED')",
                        name="ck_casino_investigation_status"),
        Index("ix_casino_investigation_owner_created", "player_profile_id", "created_at"),
        Index("ix_casino_investigation_external_transaction", "external_transaction_id"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    player_profile_id: Mapped[int] = mapped_column(ForeignKey("casino_player_profiles.id", ondelete="CASCADE"), nullable=False)
    external_transaction_id: Mapped[str] = mapped_column(String(200), nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="OPEN", nullable=False)
    source_snapshot: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow,
                                                 onupdate=utcnow, nullable=False)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class ChipLedgerEntry(Base):
    __tablename__ = "casino_chip_ledger"
    __table_args__ = (
        UniqueConstraint("idempotency_key", name="uq_casino_chip_idempotency"),
        Index("ix_casino_chip_owner_created", "player_profile_id", "created_at"),
        CheckConstraint("chip_delta <> 0", name="ck_casino_chip_nonzero_delta"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    player_profile_id: Mapped[int] = mapped_column(ForeignKey("casino_player_profiles.id", ondelete="CASCADE"), nullable=False)
    idempotency_key: Mapped[str] = mapped_column(String(240), nullable=False)
    event_type: Mapped[str] = mapped_column(String(64), nullable=False)
    chip_delta: Mapped[int] = mapped_column(Integer, nullable=False)
    reason_code: Mapped[str] = mapped_column(String(100), nullable=False)
    investigation_id: Mapped[str | None] = mapped_column(ForeignKey("casino_investigations.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class CasinoRouletteSpin(Base):
    __tablename__ = "casino_roulette_spins"
    __table_args__ = (
        UniqueConstraint("player_profile_id", "idempotency_key", name="uq_casino_spin_idempotency"),
        CheckConstraint("outcome_category IN ('SELLER_TRUST','PRICE_DETECTIVE','DELIVERY_RISK','PRODUCT_AUTHENTICITY','PAYMENT_SECURITY','HIDDEN_THREAT','JACKPOT_INVESTIGATION')",
                        name="ck_casino_spin_category"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    investigation_id: Mapped[str] = mapped_column(ForeignKey("casino_investigations.id", ondelete="CASCADE"), nullable=False, index=True)
    player_profile_id: Mapped[int] = mapped_column(ForeignKey("casino_player_profiles.id", ondelete="CASCADE"), nullable=False)
    idempotency_key: Mapped[str] = mapped_column(String(160), nullable=False)
    outcome_category: Mapped[str] = mapped_column(String(40), nullable=False)
    configuration_version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class CasinoRiskCard(Base):
    __tablename__ = "casino_risk_cards"
    __table_args__ = (
        CheckConstraint("risk_level IN ('UNKNOWN','LOW','MEDIUM','HIGH','CRITICAL')",
                        name="ck_casino_card_risk_level"),
        Index("ix_casino_risk_card_investigation_generated", "investigation_id", "generated_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    investigation_id: Mapped[str] = mapped_column(ForeignKey("casino_investigations.id", ondelete="CASCADE"), nullable=False)
    card_type: Mapped[str] = mapped_column(String(40), nullable=False)
    risk_level: Mapped[str] = mapped_column(String(16), default="UNKNOWN", nullable=False)
    evidence: Mapped[list | dict] = mapped_column(JSON, default=list, nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    provenance: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    model_version: Mapped[str | None] = mapped_column(String(100))
    score_type: Mapped[str | None] = mapped_column(String(100))
    score_value: Mapped[float | None] = mapped_column(Float)
    generated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class DealerMessage(Base):
    __tablename__ = "casino_dealer_messages"
    __table_args__ = (Index("ix_casino_dealer_investigation_created", "investigation_id", "created_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    investigation_id: Mapped[str] = mapped_column(ForeignKey("casino_investigations.id", ondelete="CASCADE"), nullable=False)
    sender_type: Mapped[str] = mapped_column(String(16), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    context_references: Mapped[list | dict] = mapped_column(JSON, default=list, nullable=False)
    provider: Mapped[str | None] = mapped_column(String(80))
    model: Mapped[str | None] = mapped_column(String(100))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Achievement(Base):
    __tablename__ = "casino_achievements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(48), nullable=False, unique=True)
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str] = mapped_column(String(300), nullable=False)
    rule_version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    active: Mapped[bool] = mapped_column(default=True, nullable=False)


class CasinoPlayerAchievement(Base):
    __tablename__ = "casino_player_achievements"
    __table_args__ = (UniqueConstraint("player_profile_id", "achievement_id", name="uq_casino_player_achievement"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    player_profile_id: Mapped[int] = mapped_column(ForeignKey("casino_player_profiles.id", ondelete="CASCADE"), nullable=False)
    achievement_id: Mapped[int] = mapped_column(ForeignKey("casino_achievements.id", ondelete="CASCADE"), nullable=False)
    progress: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    unlocked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    source_event_id: Mapped[int | None] = mapped_column(ForeignKey("casino_events.id", ondelete="SET NULL"))


class CasinoEvent(Base):
    __tablename__ = "casino_events"
    __table_args__ = (
        UniqueConstraint("idempotency_key", name="uq_casino_event_idempotency"),
        Index("ix_casino_event_owner_created", "player_profile_id", "created_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    player_profile_id: Mapped[int] = mapped_column(ForeignKey("casino_player_profiles.id", ondelete="CASCADE"), nullable=False)
    investigation_id: Mapped[str | None] = mapped_column(ForeignKey("casino_investigations.id", ondelete="SET NULL"))
    event_type: Mapped[str] = mapped_column(String(64), nullable=False)
    idempotency_key: Mapped[str | None] = mapped_column(String(240))
    event_metadata: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
