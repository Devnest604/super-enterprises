from beanie import init_beanie
from pymongo import AsyncMongoClient

from app.models import DOCUMENT_MODELS


async def init_db(uri: str, db_name: str) -> AsyncMongoClient:
    """Connect to MongoDB and register every Beanie document model."""
    client: AsyncMongoClient = AsyncMongoClient(uri, tz_aware=True)
    await init_beanie(database=client[db_name], document_models=DOCUMENT_MODELS)
    return client
