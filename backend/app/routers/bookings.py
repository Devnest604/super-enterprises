"""Booking requests. Only verified accounts can send one; the agency then
confirms or declines it (admin dashboard, phase 5). No payment is taken."""

import secrets
from datetime import date, datetime, timedelta, timezone

from beanie import PydanticObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from pymongo.errors import DuplicateKeyError

from app.config import get_settings
from app.deps import get_current_user, require_verified
from app.limiter import limiter
from app.models import Booking, Package, Review, User
from app.models.booking import ACTIVE_STATUSES, PackageSnapshot
from app.schemas.booking import BookingIn, BookingOut
from app.services.email import booking_alert_email, booking_received_email, send_email

router = APIRouter(prefix="/bookings", tags=["bookings"])

IST = timezone(timedelta(hours=5, minutes=30))  # the agency's calendar; India has no DST
MAX_ADVANCE_DAYS = 730
MAX_OPEN_REQUESTS = 10
REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # no 0/O or 1/I


def today_ist() -> date:
    return datetime.now(IST).date()


def _new_ref() -> str:
    return "SE-" + "".join(secrets.choice(REF_ALPHABET) for _ in range(6))


def _my_bookings_url() -> str:
    return f"{get_settings().site_url}/account/bookings"


def _alert_staff(tasks: BackgroundTasks, booking: Booking, event: str) -> None:
    to = get_settings().notify_email
    if to:
        tasks.add_task(send_email, to, *booking_alert_email(booking, event, _my_bookings_url()))


@router.post("", status_code=201, response_model=BookingOut)
@limiter.limit("5/minute")
async def create_booking(request: Request, body: BookingIn, tasks: BackgroundTasks, user: User = Depends(require_verified)):
    today = today_ist()
    if body.start_date <= today:
        raise HTTPException(422, "Please choose a start date from tomorrow onwards")
    if body.start_date > today + timedelta(days=MAX_ADVANCE_DAYS):
        raise HTTPException(422, "Please choose a start date within the next two years")

    pkg = await Package.find_one({"slug": body.package_slug, "status": "active"})
    if not pkg:
        raise HTTPException(404, "This package is no longer available")
    if pkg.max_group_size and body.adults + body.children > pkg.max_group_size:
        raise HTTPException(422, f"This package takes up to {pkg.max_group_size} travellers per booking")

    active = {"user_id": user.id, "status": {"$in": list(ACTIVE_STATUSES)}}
    if await Booking.find_one({**active, "package_id": pkg.id, "start_date": body.start_date}):
        raise HTTPException(409, "You already have a request for this package on that date. See My bookings.")
    if await Booking.find(active).count() >= MAX_OPEN_REQUESTS:
        raise HTTPException(429, "You have too many open requests. Please call us and we will help.")

    booking = Booking(
        ref=_new_ref(),
        user_id=user.id,
        package_id=pkg.id,
        package=PackageSnapshot(
            slug=pkg.slug,
            title=pkg.title,
            image=pkg.images[0] if pkg.images else None,
            duration_days=pkg.duration_days,
            duration_nights=pkg.duration_nights,
            price=pkg.price,
        ),
        name=user.name,
        email=user.email,
        phone=user.phone,
        start_date=body.start_date,
        adults=body.adults,
        children=body.children,
        special_requests=(body.special_requests or "").strip() or None,
        currency=get_settings().currency,
        estimated_total=pkg.price * body.adults,
    )
    for _ in range(5):  # a reference clash is very unlikely; retry with a new code if it happens
        try:
            await booking.insert()
            break
        except DuplicateKeyError:
            booking.ref = _new_ref()
            booking.id = None
    else:
        raise HTTPException(503, "Could not save your request. Please try again.")

    tasks.add_task(send_email, user.email, *booking_received_email(booking, _my_bookings_url()))
    _alert_staff(tasks, booking, "new")
    return BookingOut.of(booking, today)


@router.get("/me", response_model=list[BookingOut])
async def my_bookings(user: User = Depends(get_current_user)):
    today = today_ist()
    rows = await Booking.find({"user_id": user.id}).sort("-created_at").limit(100).to_list()
    reviews = await Review.find({"booking_id": {"$in": [b.id for b in rows]}}).to_list() if rows else []
    by_booking = {r.booking_id: r for r in reviews}
    return [BookingOut.of(b, today, by_booking.get(b.id)) for b in rows]


@router.patch("/{booking_id}/cancel", response_model=BookingOut)
@limiter.limit("10/minute")
async def cancel_booking(request: Request, booking_id: str, tasks: BackgroundTasks, user: User = Depends(get_current_user)):
    try:
        booking = await Booking.get(PydanticObjectId(booking_id))
    except InvalidId:
        booking = None
    # Someone else's booking looks exactly like a missing one.
    if not booking or booking.user_id != user.id:
        raise HTTPException(404, "Booking not found")
    today = today_ist()
    if not BookingOut.of(booking, today).can_cancel:
        raise HTTPException(409, "This booking can no longer be cancelled online. Please call us.")
    booking.status = "cancelled"
    booking.updated_at = datetime.now(timezone.utc)
    await booking.save()
    _alert_staff(tasks, booking, "cancelled")
    return BookingOut.of(booking, today)
