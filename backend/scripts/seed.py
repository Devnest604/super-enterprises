"""Load services and placeholder packages into MongoDB.

Run from backend/:  .venv\\Scripts\\python -m scripts.seed
Safe to re-run: documents are upserted by slug (currencies and articles are only added, never reset), so manual edits to other
documents are kept, but seeded documents are reset to the seed content.
"""

import asyncio

from app.config import get_settings
from app.db import init_db
from app.models import Article, Currency, Package, Service
from app.seed_data import ARTICLES, CURRENCIES, PACKAGES, SERVICES


async def upsert(model, rows: list[dict]) -> None:
    for row in rows:
        doc = model(**row)
        payload = doc.model_dump(exclude={"id", "revision_id"})
        await model.get_pymongo_collection().update_one(
            {"slug": row["slug"]}, {"$set": payload}, upsert=True
        )
    print(f"{model.__name__}: {len(rows)} upserted")


async def add_missing(model, rows: list[dict], key: str) -> None:
    """Insert seed rows whose `key` is not in the database yet; existing ones stay as the admin left them.
    Inserts go through Beanie, which encodes values (like dates) that raw pymongo cannot."""
    added = 0
    for row in rows:
        if not await model.find_one({key: row[key]}):
            await model(**row).insert()
            added += 1
    print(f"{model.__name__}: {added} added")


async def main() -> None:
    s = get_settings()
    client = await init_db(s.mongodb_uri, s.mongodb_db)
    try:
        await upsert(Service, SERVICES)
        await upsert(Package, PACKAGES)
        await add_missing(Currency, CURRENCIES, "code")
        await add_missing(Article, ARTICLES, "slug")
    finally:
        await client.close()


if __name__ == "__main__":
    asyncio.run(main())
