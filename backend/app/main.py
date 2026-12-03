from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.config import get_settings
from app.db import init_db
from app.limiter import limiter
from app.routers import admin, auth, bookings, content, currencies, desk, leads, packages, reviews, services


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    client = await init_db(settings.mongodb_uri, settings.mongodb_db)
    yield
    await client.close()


def create_app() -> FastAPI:
    settings = get_settings()
    docs = settings.api_docs
    app = FastAPI(
        title="Super Enterprises API",
        version="0.1.0",
        lifespan=lifespan,
        docs_url="/docs" if docs else None,
        redoc_url="/redoc" if docs else None,
        openapi_url="/openapi.json" if docs else None,
    )
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    api = APIRouter(prefix="/api/v1")

    @api.get("/health", tags=["meta"])
    async def health():
        return {"status": "ok", "currency": settings.currency}

    for r in (auth.router, packages.router, services.router, leads.router, bookings.router, reviews.router, currencies.router, content.router, desk.router, admin.router):
        api.include_router(r)
    app.include_router(api)
    return app


app = create_app()
