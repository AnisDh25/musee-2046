"""Environment-backed settings; no secrets are committed to source control."""

from dataclasses import dataclass
import os
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:  # pragma: no cover - optional for deployed environments
    pass


@dataclass(frozen=True)
class Settings:
    app_env: str = os.getenv("APP_ENV", "development")
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./.local/trust_casino.sqlite3")
    auth_secret: str = os.getenv("TRUST_CASINO_AUTH_SECRET", "")
    source_api_token: str = os.getenv("TRUST_CASINO_SOURCE_API_TOKEN", "")
    enable_dev_auth: bool = os.getenv("TRUST_CASINO_ENABLE_DEV_AUTH", "false").lower() == "true"
    dev_user_id: str = os.getenv("TRUST_CASINO_DEV_USER_ID", "local-player")
    auto_create_schema: bool = os.getenv(
        "TRUST_CASINO_AUTO_CREATE_SCHEMA", "true" if os.getenv("APP_ENV", "development") == "development" else "false"
    ).lower() == "true"
    frontend_origin: str = os.getenv("TRUST_CASINO_FRONTEND_ORIGIN", "http://127.0.0.1:8000")
    transaction_provider: str = os.getenv("TRUST_CASINO_TRANSACTION_PROVIDER", "")
    dealer_provider: str = os.getenv("TRUST_CASINO_DEALER_PROVIDER", "")


settings = Settings()


def prepare_local_database_directory(database_url: str) -> None:
    """Create only the parent folder for the default local SQLite database."""
    prefix = "sqlite:///"
    if database_url.startswith(prefix) and not database_url.endswith(":memory:"):
        path = Path(database_url[len(prefix):])
        if not path.is_absolute():
            path = Path.cwd() / path
        path.parent.mkdir(parents=True, exist_ok=True)
