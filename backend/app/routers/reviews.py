"""Traveller reviews. A review can only be written for the traveller's own
confirmed booking once the trip has ended, and is public only after an admin
approves it (routers/admin.py). Approved reviews set the package rating."""

from beanie import PydanticObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Request
from pymongo.errors import DuplicateKeyError

from app.config import get_settings
from app.deps import get_current_user
from app.limiter import limiter
from app.models import Booking, Package, Review, User
from app.routers.bookings import today_ist
from app.schemas.booking import trip_ended
from app.schemas.review import MyReview, ReviewIn, ReviewOut
from app.services.email import review_alert_email, send_email

router = APIRouter(prefix="/reviews", tags=["reviews"])


def public_name(name: str) -> str:
    """"Asha Rao" → "Asha R." so full names are not published."""
    parts = name.split()
    if not parts:
        return "Traveller"
    return parts[0] if len(parts) == 1 else f"{parts[0]} {parts[-1][0].upper()}."


async def refresh_rating(package_id: PydanticObjectId) -> None:
    """Recompute a package's rating from its approved reviews."""
    cursor = await Review.get_pymongo_collection().aggregate(
        [
            {"$match": {"package_id": package_id, "status": "approved"}},
            {"$group": {"_id": None, "avg": {"$avg": "$rating"}, "n": {"$sum": 1}}},
        ]
    )
    row = next(iter([r async for r in cursor]), None)
    await Package.get_pymongo_collection().update_one(
        {"_id": package_id},
        {"$set": {"rating_avg": round(row["avg"], 1) if row else 0, "rating_count": row["n"] if row else 0}},
    )


@router.post("", status_code=201, response_model=MyReview)
@limiter.limit("5/minute")
async def create_review(request: Request, body: ReviewIn, tasks: BackgroundTasks, user: User = Depends(get_current_user)):
    try:
        booking = await Booking.get(PydanticObjectId(body.booking_id))
    except InvalidId:
        booking = None
    if not booking or booking.user_id != user.id:
        raise HTTPException(404, "Booking not found")
    if not trip_ended(booking, today_ist()):
        raise HTTPException(409, "You can review a confirmed trip once it has ended")

    review = Review(
        booking_id=booking.id,
        user_id=user.id,
        package_id=booking.package_id,
        package_slug=booking.package.slug,
        package_title=booking.package.title,
        author_name=public_name(user.name),
        rating=body.rating,
        title=body.title,
        comment=body.comment,
        travelled_on=booking.start_date,
    )
    try:
        await review.insert()
    except DuplicateKeyError:
        raise HTTPException(409, "You have already reviewed this trip") from None

    if to := get_settings().notify_email:
        tasks.add_task(send_email, to, *review_alert_email(review, f"{get_settings().site_url}/admin/reviews"))
    return MyReview(rating=review.rating, status=review.status)


@router.get("/featured", response_model=list[ReviewOut])
async def featured_reviews(limit: int = Query(6, ge=1, le=12)):
    """Approved reviews an admin chose for the home page."""
    rows = await Review.find({"status": "approved", "featured": True}).sort("-created_at").limit(limit).to_list()
    return [ReviewOut.of(r) for r in rows]


async def package_reviews(slug: str) -> list[ReviewOut]:
    rows = await Review.find({"package_slug": slug, "status": "approved"}).sort("-created_at").limit(50).to_list()
    return [ReviewOut.of(r) for r in rows]
