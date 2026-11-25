"""Load services and placeholder packages into MongoDB.

Run from backend/:  .venv\\Scripts\\python -m scripts.seed
Safe to re-run: documents are upserted by slug (currencies are only added, never reset), so manual edits to other
documents are kept, but seeded documents are reset to the seed content.
"""

import asyncio

from app.config import get_settings
from app.db import init_db
from app.models import Currency, Package, Service
from app.seed_data import CURRENCIES, PACKAGES, SERVICES


async def upsert(model, rows: list[dict]) -> None:
    for row in rows:
        doc = model(**row)
        payload = doc.model_dump(exclude={"id", "revision_id"})
        await model.get_pymongo_collection().update_one(
            {"slug": row["slug"]}, {"$set": payload}, upsert=True
        )
    print(f"{model.__name__}: {len(rows)} upserted")


async def add_missing_currencies() -> None:
    """Insert seed currencies that are not on the board yet; existing rates stay as the admin set them."""
    added = 0
    for row in CURRENCIES:
        payload = Currency(**row).model_dump(exclude={"id", "revision_id"})
        res = await Currency.get_pymongo_collection().update_one({"code": row["code"]}, {"$setOnInsert": payload}, upsert=True)
        added += res.upserted_id is not None
    print(f"Currency: {added} added")


async def main() -> None:
    s = get_settings()
    client = await init_db(s.mongodb_uri, s.mongodb_db)
    try:
        await upsert(Service, SERVICES)
        await upsert(Package, PACKAGES)
        await add_missing_currencies()
    finally:
        await client.close()


if __name__ == "__main__":
    asyncio.run(main())
