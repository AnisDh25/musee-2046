from datetime import datetime
import json
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class APIStatus(BaseModel):
    status: str
    message: str | None = None


class TransactionItem(BaseModel):
    transaction_id: str
    display_label: str
    provenance: str


class TransactionList(BaseModel):
    status: str
    items: list[TransactionItem]


class SourceTransactionInput(BaseModel):
    user_id: str = Field(min_length=1, max_length=160)
    transaction_id: str = Field(min_length=1, max_length=200)
    display_label: str = Field(min_length=1, max_length=240)
    provenance: str = Field(min_length=1, max_length=300)
    research_dataset: Literal["olist", "ieee_cis"] | None = None
    evidence: dict[str, Any] = Field(default_factory=dict)

    @field_validator("evidence")
    @classmethod
    def validate_evidence(cls, value: dict[str, Any]) -> dict[str, Any]:
        allowed = {"seller", "price", "delivery", "security"}
        if set(value) - allowed:
            raise ValueError("Evidence keys may only be seller, price, delivery, or security.")
        if len(json.dumps(value, ensure_ascii=False, separators=(",", ":"))) > 12_000:
            raise ValueError("Evidence exceeds the 12 KB per-transaction limit.")
        return value


class SourceTransactionSync(BaseModel):
    items: list[SourceTransactionInput] = Field(min_length=1, max_length=500)


class InvestigationCreate(BaseModel):
    transaction_id: str = Field(min_length=1, max_length=200)


class InvestigationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    external_transaction_id: str
    status: str
    created_at: datetime
    completed_at: datetime | None = None


class InvestigationList(BaseModel):
    items: list[InvestigationOut]
    next_cursor: str | None = None


class RouletteSpinRequest(BaseModel):
    idempotency_key: str = Field(min_length=8, max_length=160)


class RouletteSpinOut(BaseModel):
    outcome_category: str
    configuration_version: int
    created_at: datetime
    replayed: bool = False
    note: str = "Investigation category only; it does not change a transaction risk score or decision."


class RiskCardOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    card_type: str
    risk_level: str
    evidence: list[Any] | dict[str, Any]
    explanation: str
    provenance: dict[str, Any]
    model_version: str | None
    score_type: str | None
    score_value: float | None
    generated_at: datetime


class CardReviewRequest(BaseModel):
    card_id: int


class MissingEvidenceRequest(BaseModel):
    card_id: int
    missing_source: str = Field(min_length=3, max_length=120)


class DealerMessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class DealerReply(BaseModel):
    status: str
    message: str
    provider: str | None = None
    evidence_references: list[int] = Field(default_factory=list)
    sender_type: str = "DEALER"


class LedgerEntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    event_type: str
    chip_delta: int
    reason_code: str
    investigation_id: str | None
    created_at: datetime


class PlayerDashboard(BaseModel):
    level: int
    experience_points: int
    trust_chips: int
    active_investigations: int
    completed_investigations: int
    achievements_unlocked: int


class AchievementOut(BaseModel):
    code: str
    title: str
    description: str
    progress: int
    unlocked: bool
    unlocked_at: datetime | None = None


class ModelAvailability(BaseModel):
    models: dict[str, dict[str, Any]]
