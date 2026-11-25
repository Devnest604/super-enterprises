"""Foreign-exchange rates for the public currency page. Admins edit them
through /admin/currencies (routers/admin.py)."""

from fastapi import APIRouter

from app.models import Currency

router = APIRouter(prefix="/currencies", tags=["currencies"])

PUBLIC_FIELDS = {"code", "name", "country", "symbol", "buy", "sell", "updated_at"}


@router.get("")
async def list_currencies():
    rows = await Currency.find({"active": True}).sort("order").to_list()
    return [c.model_dump(include=PUBLIC_FIELDS) for c in rows]
