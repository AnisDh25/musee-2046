"""Load the reviewed notebook artifacts without running notebooks or training."""

from pathlib import Path


def load_research_models() -> dict:
    from ML.src.delivery_model import DeliveryModelService
    from ML.src.fraud_model import FraudModelService
    from ML.src.price_anomaly import PriceAnomalyService

    artifacts = Path(__file__).resolve().parents[3] / "ML" / "artifacts"
    return {
        "olist_delivery": DeliveryModelService(artifacts),
        "olist_price_anomaly": PriceAnomalyService(artifacts),
        "ieee_cis_fraud": FraudModelService(artifacts),
    }
