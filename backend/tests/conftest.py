"""Tests run against a real MongoDB (Atlas or local) using a throwaway database.

The database is MONGODB_DB from .env with a `_test` suffix and is dropped after
each test. If MongoDB is unreachable, every DB test is skipped.
"""

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from pymongo import AsyncMongoClient

from app.config import get_settings
from app.db import init_db
from app.limiter import limiter
from app.main import create_app
from app.models import Article, Currency, Package, Service
from app.seed_data import ARTICLES, CURRENCIES, PACKAGES, SERVICES


@pytest_asyncio.fixture
async def client(monkeypatch):
    s = get_settings()
    # Never send real mail from tests, whatever .env says; emails land in OUTBOX.
    monkeypatch.setattr(s, "smtp_host", "")
    monkeypatch.setattr(s, "notify_email", "desk@example.test")
    db_name = f"{s.mongodb_db}_test"
    probe = AsyncMongoClient(s.mongodb_uri, serverSelectionTimeoutMS=3000)
    try:
        await probe.admin.command("ping")
    except Exception as exc:  # noqa: BLE001
        pytest.skip(f"MongoDB not reachable: {exc}")
    finally:
        await probe.close()

    mongo = await init_db(s.mongodb_uri, db_name)
    await Service.insert_many([Service(**r) for r in SERVICES])
    await Package.insert_many([Package(**r) for r in PACKAGES])
    await Currency.insert_many([Currency(**r) for r in CURRENCIES])
    await Article.insert_many([Article(**r) for r in ARTICLES])
    limiter.reset()

    # ASGITransport does not run the lifespan, so the DB is initialised above.
    app = create_app()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c

    await mongo.drop_database(db_name)
    await mongo.close()
