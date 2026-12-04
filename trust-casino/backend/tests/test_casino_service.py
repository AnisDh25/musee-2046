import unittest
from sqlalchemy import create_engine, func
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi import HTTPException

from backend.app.db.base import Base
from backend.app.models import (CasinoInvestigation, CasinoPlayerProfile, CasinoRiskCard,
                                CasinoRouletteSpin, ChipLedgerEntry)
from backend.app.services.casino import (complete_investigation, get_or_create_profile,
    create_investigation, identify_missing_evidence, review_card, seed_achievements, spin_roulette)


class CasinoServiceTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://", connect_args={"check_same_thread": False},
                                    poolclass=StaticPool)
        Base.metadata.create_all(self.engine)
        self.factory = sessionmaker(bind=self.engine, expire_on_commit=False)
        self.db = self.factory()
        seed_achievements(self.db)
        self.player = get_or_create_profile(self.db, "player-a")
        self.investigation = CasinoInvestigation(
            player_profile_id=self.player.id,
            external_transaction_id="external-reference-1",
            source_snapshot={"provenance": "test fixture"},
        )
        self.db.add(self.investigation)
        self.db.flush()
        self.cards = []
        for card_type in ("SELLER", "PRICE", "DELIVERY", "SECURITY"):
            card = CasinoRiskCard(
                investigation_id=self.investigation.id,
                card_type=card_type,
                risk_level="UNKNOWN",
                evidence=[],
                explanation="No test evidence.",
                provenance={"source": "unit test"},
            )
            self.db.add(card)
            self.cards.append(card)
        self.db.commit()

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def test_roulette_is_idempotent_and_does_not_write_risk(self):
        first, replayed = spin_roulette(self.db, self.player, self.investigation.id, "request-123")
        second, second_replayed = spin_roulette(self.db, self.player, self.investigation.id, "request-123")
        self.assertFalse(replayed)
        self.assertTrue(second_replayed)
        self.assertEqual(first.id, second.id)
        self.assertEqual(self.db.query(CasinoRouletteSpin).count(), 1)
        levels = [card.risk_level for card in self.cards]
        self.assertEqual(levels, ["UNKNOWN"] * 4)

    def test_ownership_is_enforced(self):
        other = get_or_create_profile(self.db, "player-b")
        with self.assertRaises(HTTPException) as context:
            spin_roulette(self.db, other, self.investigation.id, "request-456")
        self.assertEqual(context.exception.status_code, 404)

    def test_card_reward_and_completion_rewards_are_idempotent(self):
        results = [review_card(self.db, self.player, self.investigation.id, card.id) for card in self.cards]
        self.assertTrue(results[-1]["reward_issued"])
        replay = review_card(self.db, self.player, self.investigation.id, self.cards[0].id)
        self.assertTrue(replay["replayed"])
        completed = complete_investigation(self.db, self.player, self.investigation.id)
        again = complete_investigation(self.db, self.player, self.investigation.id)
        self.assertEqual(completed.status, "COMPLETED")
        self.assertEqual(again.status, "COMPLETED")
        total = self.db.query(func.sum(ChipLedgerEntry.chip_delta)).filter_by(
            player_profile_id=self.player.id).scalar()
        self.assertEqual(total, 35)
        self.assertEqual(self.db.query(ChipLedgerEntry).count(), 2)

    def test_missing_evidence_reward_is_specific_and_idempotent(self):
        first = identify_missing_evidence(self.db, self.player, self.investigation.id,
                                          self.cards[0].id, "seller_history")
        replay = identify_missing_evidence(self.db, self.player, self.investigation.id,
                                           self.cards[0].id, "seller_history")
        self.assertTrue(first["reward_issued"])
        self.assertTrue(replay["replayed"])
        self.assertEqual(self.db.query(ChipLedgerEntry).count(), 1)
        self.assertEqual(self.db.query(ChipLedgerEntry).one().chip_delta, 10)
        with self.assertRaises(HTTPException) as mismatch:
            identify_missing_evidence(self.db, self.player, self.investigation.id,
                                      self.cards[0].id, "payment_verification_data")
        self.assertEqual(mismatch.exception.status_code, 422)

    def test_investigation_uses_provider_evidence_without_inventing_scores(self):
        class Provider:
            configured = True

            def get_visible(self, user_id, transaction_id):
                from backend.app.services.transactions import TransactionSummary
                return TransactionSummary(
                    transaction_id=transaction_id,
                    display_label="Verified host order",
                    evidence={"seller": [{"source": "seller_profile", "value": "verified"}]},
                    provenance="host application API",
                )

        investigation = create_investigation(self.db, self.player, "real-host-order-1", Provider())
        seller = self.db.query(CasinoRiskCard).filter_by(
            investigation_id=investigation.id, card_type="SELLER").one()
        price = self.db.query(CasinoRiskCard).filter_by(
            investigation_id=investigation.id, card_type="PRICE").one()
        self.assertEqual(seller.evidence[0]["value"], "verified")
        self.assertEqual(seller.risk_level, "UNKNOWN")
        self.assertEqual(price.evidence, [])
        self.assertEqual(price.risk_level, "UNKNOWN")


if __name__ == "__main__":
    unittest.main()

