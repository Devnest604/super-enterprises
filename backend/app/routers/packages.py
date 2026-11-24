import re
from typing import Literal

from fastapi import APIRouter, HTTPException, Query

from app.models import Package
from app.routers.reviews import package_reviews
from app.schemas.review import ReviewOut

router = APIRouter(prefix="/packages", tags=["packages"])

SORTS = {
    "popular": [("featured", -1), ("rating_count", -1)],
    "price_asc": [("price", 1)],
    "price_desc": [("price", -1)],
    "duration": [("duration_days", 1)],
    "rating": [("rating_avg", -1)],
}


def _range(lo, hi) -> dict:
    r = {}
    if lo is not None:
        r["$gte"] = lo
    if hi is not None:
        r["$lte"] = hi
    return r


@router.get("")
async def list_packages(
    q: str | None = None,
    category: str | None = None,
    destination: str | None = None,
    min_price: int | None = Query(None, ge=0),
    max_price: int | None = Query(None, ge=0),
    min_days: int | None = Query(None, ge=1),
    max_days: int | None = Query(None, ge=1),
    min_rating: float | None = Query(None, ge=0, le=5),
    sort: Literal["popular", "price_asc", "price_desc", "duration", "rating"] = "popular",
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=48),
):
    filt: dict = {"status": "active"}
    if q:
        rx = {"$regex": re.escape(q), "$options": "i"}
        filt["$or"] = [{"title": rx}, {"destination": rx}, {"cities": rx}]
    if category:
        filt["category"] = category
    if destination:
        filt["destination"] = {"$regex": f"^{re.escape(destination)}$", "$options": "i"}
    if price := _range(min_price, max_price):
        filt["price"] = price
    if days := _range(min_days, max_days):
        filt["duration_days"] = days
    if min_rating is not None:
        filt["rating_avg"] = {"$gte": min_rating}

    query = Package.find(filt)
    total = await query.count()
    items = await query.sort(SORTS[sort]).skip((page - 1) * page_size).limit(page_size).to_list()
    return {"items": items, "total": total, "page": page, "page_size": page_size}


@router.get("/featured")
async def featured_packages(limit: int = Query(6, ge=1, le=24)):
    return await Package.find({"status": "active", "featured": True}).limit(limit).to_list()


@router.get("/destinations")
async def destinations():
    """Distinct destinations per category, for filter dropdowns."""
    cursor = await Package.get_pymongo_collection().aggregate(
        [
            {"$match": {"status": "active"}},
            {
                "$group": {
                    "_id": {"category": "$category", "destination": "$destination"},
                    "count": {"$sum": 1},
                }
            },
            {"$sort": {"_id.destination": 1}},
        ]
    )
    return [
        {"category": r["_id"]["category"], "destination": r["_id"]["destination"], "count": r["count"]}
        async for r in cursor
    ]


@router.get("/{slug}/reviews", response_model=list[ReviewOut])
async def get_package_reviews(slug: str):
    """Approved reviews, newest first. Empty for unknown slugs."""
    return await package_reviews(slug)


@router.get("/{slug}")
async def get_package(slug: str):
    pkg = await Package.find_one({"slug": slug, "status": "active"})
    if not pkg:
        raise HTTPException(404, "Package not found")
    return pkg
