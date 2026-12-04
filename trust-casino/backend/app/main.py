from contextlib import asynccontextmanager
import logging
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect

from backend.app.api.routes import router
from backend.app.core.config import settings
from backend.app.db.base import Base
from backend.app.db.session import engine, SessionLocal
from backend.app.models import *  # noqa: F403 - register SQLAlchemy models
from backend.app.services.casino import seed_achievements
from backend.app.services.transactions import load_transaction_provider
from backend.app.services.dealer import load_dealer_provider
from backend.app.services.ml_runtime import load_research_models

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.auto_create_schema and settings.app_env == "development":
        Base.metadata.create_all(bind=engine)
    if inspect(engine).has_table("casino_achievements"):
        with SessionLocal() as db:
            seed_achievements(db)
    for name, loader, spec in (
        ("transaction_provider", load_transaction_provider, settings.transaction_provider),
        ("dealer_provider", load_dealer_provider, settings.dealer_provider),
    ):
        try:
            setattr(app.state, name, loader(spec))
        except Exception:
            logger.exception("Optional Casino provider unavailable: %s", name)
            setattr(app.state, name, None)
    try:
        app.state.ml_services = load_research_models()
    except Exception:
        logger.exception("Research model artifacts could not be loaded")
        app.state.ml_services = {}
    yield


app = FastAPI(title="TRUST CASINO", version="0.1.0", lifespan=lifespan)
app.include_router(router)
FRONTEND = Path(__file__).resolve().parents[2] / "frontend"
app.mount("/assets", StaticFiles(directory=FRONTEND / "assets"), name="assets")
app.mount("/js", StaticFiles(directory=FRONTEND / "js"), name="js")


@app.get("/api/health")
def health():
    from backend.app.services.transactions import UnconfiguredTransactionProvider
    provider = getattr(app.state, "transaction_provider", UnconfiguredTransactionProvider())
    return {"status": "healthy", "service": "trust-casino",
            "transaction_provider": ("host_api" if getattr(provider, "configured", False)
                                     else "source_sync" if settings.source_api_token else "unconfigured")}


@app.get("/")
def index():
    return FileResponse(FRONTEND / "index.html")


@app.exception_handler(Exception)
async def unhandled_error(request, exc):
    return JSONResponse(status_code=500, content={"detail": {"status": "PREDICTION_FAILED",
                        "message": "The request could not be completed."}})
