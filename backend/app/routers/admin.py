"""Admin dashboard API. Every route requires an admin account (see
scripts/make_admin.py). Packages are never deleted, only archived, because
bookings point at them."""

import re
from datetime import datetime, timedelta, timezone
from typing import Literal

from beanie import PydanticObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from pymongo.errors import DuplicateKeyError

from app.config import get_settings
from app.deps import require_admin
from app.models import Article, Booking, Currency, Lead, OfferBanner, Package, Review, User
from app.routers.bookings import today_ist
from app.routers.content import offer_is_showing
from app.routers.reviews import refresh_rating
from app.schemas.admin import (
    AdminBookingOut,
    AdminUserOut,
    BookingUpdateIn,
    LeadUpdateIn,
    PackageIn,
    PackageStatusIn,
)
from app.schemas.content import ArticleIn, OfferBannerIn
from app.schemas.currency import CurrencyBoardIn
from app.schemas.review import AdminReviewOut, ReviewUpdateIn
from app.services.email import booking_status_email, send_email

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])

PAGE_SIZE = 20
# Which status an admin may move a booking to, from each status. Cancelled and
# declined are final; only their note can still be edited.
TRANSITIONS = {"pending": {"confirmed", "declined", "cancelled"}, "confirmed": {"cancelled"}}


def _oid(value: str) -> PydanticObjectId:
    try:
        return PydanticObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(404, "Not found") from None


def _search(q: str | None, fields: list[str]) -> dict:
    if not q or not q.strip():
        return {}
    rx = {"$regex": re.escape(q.strip()), "$options": "i"}
    return {"$or": [{f: rx} for f in fields]}


def _page(items, total: int, page: int) -> dict:
    return {"items": items, "total": total, "page": page, "page_size": PAGE_SIZE}


def _package_out(p: Package) -> dict:
    return {"id": str(p.id), **p.model_dump(exclude={"id", "revision_id"})}


def _lead_out(lead: Lead) -> dict:
    return {"id": str(lead.id), **lead.model_dump(exclude={"id", "revision_id"})}


# ---- Overview -----------------------------------------------------------------

@router.get("/stats")
async def stats():
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    recent_bookings = await Booking.find().sort("-created_at").limit(5).to_list()
    recent_leads = await Lead.find({"status": "new"}).sort("-created_at").limit(5).to_list()
    return {
        "bookings_pending": await Booking.find({"status": "pending"}).count(),
        "bookings_upcoming": await Booking.find({"status": "confirmed", "start_date": {"$gte": today_ist()}}).count(),
        "bookings_week": await Booking.find({"created_at": {"$gte": week_ago}}).count(),
        "leads_new": await Lead.find({"status": "new"}).count(),
        "reviews_pending": await Review.find({"status": "pending"}).count(),
        "packages_active": await Package.find({"status": "active"}).count(),
        "packages_draft": await Package.find({"status": "draft"}).count(),
        "users": await User.find().count(),
        "users_week": await User.find({"created_at": {"$gte": week_ago}}).count(),
        "recent_bookings": [AdminBookingOut.of(b) for b in recent_bookings],
        "recent_leads": [_lead_out(lead) for lead in recent_leads],
    }


# ---- Bookings -----------------------------------------------------------------

@router.get("/bookings")
async def list_bookings(
    status: Literal["pending", "confirmed", "cancelled", "declined"] | None = None,
    q: str | None = Query(None, max_length=80),
    page: int = Query(1, ge=1),
):
    filt = _search(q, ["ref", "name", "email", "phone", "package.title"])
    if status:
        filt["status"] = status
    query = Booking.find(filt)
    total = await query.count()
    rows = await query.sort("-created_at").skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).to_list()
    return _page([AdminBookingOut.of(b) for b in rows], total, page)


@router.patch("/bookings/{booking_id}", response_model=AdminBookingOut)
async def update_booking(booking_id: str, body: BookingUpdateIn, tasks: BackgroundTasks):
    booking = await Booking.get(_oid(booking_id))
    if not booking:
        raise HTTPException(404, "Booking not found")
    changed_status = body.status is not None and body.status != booking.status
    if changed_status and body.status not in TRANSITIONS.get(booking.status, set()):
        raise HTTPException(409, f"A {booking.status} booking cannot be marked {body.status}")
    if "admin_note" in body.model_fields_set:
        booking.admin_note = (body.admin_note or "").strip() or None
    if changed_status:
        booking.status = body.status
    booking.updated_at = datetime.now(timezone.utc)
    await booking.save()
    if changed_status:
        url = f"{get_settings().site_url}/account/bookings"
        tasks.add_task(send_email, booking.email, *booking_status_email(booking, url))
    return AdminBookingOut.of(booking)


# ---- Leads --------------------------------------------------------------------

@router.get("/leads")
async def list_leads(
    type: Literal["contact", "callback", "service_enquiry", "trip_request"] | None = None,
    status: Literal["new", "contacted", "closed"] | None = None,
    q: str | None = Query(None, max_length=80),
    page: int = Query(1, ge=1),
):
    filt = _search(q, ["name", "phone", "email", "message", "subject"])
    if type:
        filt["type"] = type
    if status:
        filt["status"] = status
    query = Lead.find(filt)
    total = await query.count()
    rows = await query.sort("-created_at").skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).to_list()
    return _page([_lead_out(lead) for lead in rows], total, page)


@router.patch("/leads/{lead_id}")
async def update_lead(lead_id: str, body: LeadUpdateIn):
    lead = await Lead.get(_oid(lead_id))
    if not lead:
        raise HTTPException(404, "Enquiry not found")
    lead.status = body.status
    await lead.save()
    return _lead_out(lead)


# ---- Packages -----------------------------------------------------------------

@router.get("/packages")
async def list_packages(
    status: Literal["active", "draft", "archived"] | None = None,
    category: Literal["umrah-hajj", "india", "international"] | None = None,
    q: str | None = Query(None, max_length=80),
):
    filt = _search(q, ["title", "destination", "slug"])
    if status:
        filt["status"] = status
    if category:
        filt["category"] = category
    rows = await Package.find(filt).sort([("status", 1), ("created_at", -1)]).limit(500).to_list()
    return [_package_out(p) for p in rows]


@router.get("/packages/{package_id}")
async def get_package(package_id: str):
    pkg = await Package.get(_oid(package_id))
    if not pkg:
        raise HTTPException(404, "Package not found")
    return _package_out(pkg)


@router.post("/packages", status_code=201)
async def create_package(body: PackageIn):
    pkg = Package(**body.model_dump())
    try:
        await pkg.insert()
    except DuplicateKeyError:
        raise HTTPException(409, "Another package already uses this slug") from None
    return _package_out(pkg)


@router.put("/packages/{package_id}")
async def update_package(package_id: str, body: PackageIn):
    pkg = await Package.get(_oid(package_id))
    if not pkg:
        raise HTTPException(404, "Package not found")
    for key, value in body.model_dump().items():
        setattr(pkg, key, value)
    try:
        await pkg.save()
    except DuplicateKeyError:
        raise HTTPException(409, "Another package already uses this slug") from None
    return _package_out(pkg)


@router.patch("/packages/{package_id}/status")
async def set_package_status(package_id: str, body: PackageStatusIn):
    pkg = await Package.get(_oid(package_id))
    if not pkg:
        raise HTTPException(404, "Package not found")
    if body.status == "active" and not pkg.images:
        raise HTTPException(422, "Add at least one image before publishing")
    pkg.status = body.status
    await pkg.save()
    return _package_out(pkg)


# ---- Reviews ------------------------------------------------------------------

@router.get("/reviews")
async def list_reviews(
    status: Literal["pending", "approved", "hidden"] | None = None,
    page: int = Query(1, ge=1),
):
    query = Review.find({"status": status} if status else {})
    total = await query.count()
    rows = await query.sort("-created_at").skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).to_list()
    return _page([AdminReviewOut.of(r) for r in rows], total, page)


@router.patch("/reviews/{review_id}", response_model=AdminReviewOut)
async def update_review(review_id: str, body: ReviewUpdateIn):
    """Approve or hide a review, and/or feature it on the home page. Only
    approved reviews can be featured; hiding one also un-features it."""
    review = await Review.get(_oid(review_id))
    if not review:
        raise HTTPException(404, "Review not found")
    status_changed = body.status is not None and body.status != review.status
    if status_changed:
        review.status = body.status
        review.reviewed_at = datetime.now(timezone.utc)
        if review.status != "approved":
            review.featured = False
    if body.featured is not None:
        if body.featured and review.status != "approved":
            raise HTTPException(409, "Approve the review before featuring it")
        review.featured = body.featured
    await review.save()
    if status_changed:
        await refresh_rating(review.package_id)
    return AdminReviewOut.of(review)


# ---- Currency exchange --------------------------------------------------------

def _currency_out(c: Currency) -> dict:
    return c.model_dump(exclude={"id", "revision_id"})


@router.get("/currencies")
async def list_currencies():
    """Every row of the rate board, hidden ones included, in display order."""
    return [_currency_out(c) for c in await Currency.find_all().sort("order").to_list()]


@router.put("/currencies")
async def save_currencies(body: CurrencyBoardIn):
    """Replace the board. A row's `updated_at` moves only when its rate changes,
    so the public page can say when each rate was last set."""
    existing = {c.code: c for c in await Currency.find_all().to_list()}
    now = datetime.now(timezone.utc)
    for order, row in enumerate(body.currencies):
        doc = existing.pop(row.code, None)
        if doc is None:
            await Currency(**row.model_dump(), order=order, updated_at=now).insert()
            continue
        if doc.rate != row.rate:
            doc.updated_at = now
        for key, value in row.model_dump().items():
            setattr(doc, key, value)
        doc.order = order
        await doc.save()
    for doc in existing.values():
        await doc.delete()
    return await list_currencies()


# ---- Offer strip --------------------------------------------------------------

def _offer_out(o: OfferBanner) -> dict:
    return {**o.model_dump(exclude={"id", "revision_id"}), "showing": offer_is_showing(o)}


@router.get("/offer-banner")
async def get_offer_banner():
    return _offer_out(await OfferBanner.find_one() or OfferBanner())


@router.put("/offer-banner")
async def save_offer_banner(body: OfferBannerIn):
    offer = await OfferBanner.find_one() or OfferBanner()
    for key, value in body.model_dump().items():
        setattr(offer, key, value)
    offer.updated_at = datetime.now(timezone.utc)
    await offer.save()
    return _offer_out(offer)


# ---- Travel guides and news -----------------------------------------------------

def _article_out(a: Article) -> dict:
    return {"id": str(a.id), **a.model_dump(exclude={"id", "revision_id"})}


@router.get("/articles")
async def list_articles(kind: Literal["guide", "news"] | None = None, q: str | None = Query(None, max_length=80)):
    filt = _search(q, ["title", "place", "slug"])
    if kind:
        filt["kind"] = kind
    rows = await Article.find(filt).sort([("published_on", -1), ("created_at", -1)]).limit(500).to_list()
    return [_article_out(a) for a in rows]


@router.get("/articles/{article_id}")
async def get_article(article_id: str):
    a = await Article.get(_oid(article_id))
    if not a:
        raise HTTPException(404, "Article not found")
    return _article_out(a)


def _article_fields(body: ArticleIn) -> dict:
    data = body.model_dump()
    data["published_on"] = data["published_on"] or today_ist()
    return data


@router.post("/articles", status_code=201)
async def create_article(body: ArticleIn):
    a = Article(**_article_fields(body))
    try:
        await a.insert()
    except DuplicateKeyError:
        raise HTTPException(409, "Another article already uses this slug") from None
    return _article_out(a)


@router.put("/articles/{article_id}")
async def update_article(article_id: str, body: ArticleIn):
    a = await Article.get(_oid(article_id))
    if not a:
        raise HTTPException(404, "Article not found")
    for key, value in _article_fields(body).items():
        setattr(a, key, value)
    a.updated_at = datetime.now(timezone.utc)
    try:
        await a.save()
    except DuplicateKeyError:
        raise HTTPException(409, "Another article already uses this slug") from None
    return _article_out(a)


@router.delete("/articles/{article_id}", status_code=204)
async def delete_article(article_id: str):
    """Articles are not referenced by anything else, so they can be deleted."""
    a = await Article.get(_oid(article_id))
    if not a:
        raise HTTPException(404, "Article not found")
    await a.delete()


# ---- Users --------------------------------------------------------------------

@router.get("/users")
async def list_users(q: str | None = Query(None, max_length=80), page: int = Query(1, ge=1)):
    query = User.find(_search(q, ["name", "email", "phone"]))
    total = await query.count()
    rows = await query.sort("-created_at").skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).to_list()
    counts: dict = {}
    if rows:
        cursor = await Booking.get_pymongo_collection().aggregate(
            [{"$match": {"user_id": {"$in": [u.id for u in rows]}}}, {"$group": {"_id": "$user_id", "n": {"$sum": 1}}}]
        )
        counts = {r["_id"]: r["n"] async for r in cursor}
    items = [
        AdminUserOut(
            id=str(u.id), name=u.name, email=u.email, phone=u.phone, role=u.role,
            is_verified=u.is_verified, created_at=u.created_at, bookings=counts.get(u.id, 0),
        )
        for u in rows
    ]
    return _page(items, total, page)
