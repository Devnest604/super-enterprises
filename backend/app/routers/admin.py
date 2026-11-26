"""Admin-only dashboard API: website content (packages, guides and news, the
offer strip, forex rates, reviews), the team and analytics. Every route needs
an admin account. The work employees share with admins (enquiries, bookings,
follow-ups, customers, notes) is in routers/desk.py.

A package can be deleted only while no booking refers to it; otherwise it is
archived."""

from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from pymongo.errors import DuplicateKeyError

from app.deps import require_admin
from app.models import Article, Booking, Currency, OfferBanner, Package, Review, User
from app.routers.bookings import today_ist
from app.routers.content import offer_is_showing
from app.routers.desk import PAGE_SIZE, oid, page_of, search
from app.routers.reviews import refresh_rating
from app.schemas.admin import AdminUserOut, PackageIn, PackageStatusIn
from app.schemas.content import ArticleIn, OfferBannerIn
from app.schemas.currency import CurrencyBoardIn
from app.schemas.review import AdminReviewOut, ReviewUpdateIn
from app.services.analytics import build_analytics

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


def _package_out(p: Package) -> dict:
    return {"id": str(p.id), **p.model_dump(exclude={"id", "revision_id"})}


# ---- Packages -----------------------------------------------------------------

@router.get("/packages")
async def list_packages(
    status: Literal["active", "draft", "archived"] | None = None,
    category: Literal["umrah-hajj", "india", "international"] | None = None,
    q: str | None = Query(None, max_length=80),
):
    filt = search(q, ["title", "destination", "slug"])
    if status:
        filt["status"] = status
    if category:
        filt["category"] = category
    rows = await Package.find(filt).sort([("status", 1), ("created_at", -1)]).limit(500).to_list()
    return [_package_out(p) for p in rows]


@router.get("/packages/{package_id}")
async def get_package(package_id: str):
    pkg = await Package.get(oid(package_id))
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
    pkg = await Package.get(oid(package_id))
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
    pkg = await Package.get(oid(package_id))
    if not pkg:
        raise HTTPException(404, "Package not found")
    if body.status == "active" and not pkg.images:
        raise HTTPException(422, "Add at least one image before publishing")
    pkg.status = body.status
    await pkg.save()
    return _package_out(pkg)


@router.delete("/packages/{package_id}", status_code=204)
async def delete_package(package_id: str):
    """Delete a package nobody has booked. Booked packages are archived instead,
    so their bookings keep pointing at a real package."""
    pkg = await Package.get(oid(package_id))
    if not pkg:
        raise HTTPException(404, "Package not found")
    booked = await Booking.find({"package_id": pkg.id}).count()
    if booked:
        raise HTTPException(409, f"{booked} booking request{'s' if booked != 1 else ''} use this package. Archive it instead.")
    await pkg.delete()


# ---- Reviews ------------------------------------------------------------------

@router.get("/reviews")
async def list_reviews(
    status: Literal["pending", "approved", "hidden"] | None = None,
    page: int = Query(1, ge=1),
):
    query = Review.find({"status": status} if status else {})
    total = await query.count()
    rows = await query.sort("-created_at").skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).to_list()
    return page_of([AdminReviewOut.of(r) for r in rows], total, page)


@router.patch("/reviews/{review_id}", response_model=AdminReviewOut)
async def update_review(review_id: str, body: ReviewUpdateIn):
    """Approve or hide a review, and/or feature it on the home page. Only
    approved reviews can be featured; hiding one also un-features it."""
    review = await Review.get(oid(review_id))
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
    filt = search(q, ["title", "place", "slug"])
    if kind:
        filt["kind"] = kind
    rows = await Article.find(filt).sort([("published_on", -1), ("created_at", -1)]).limit(500).to_list()
    return [_article_out(a) for a in rows]


@router.get("/articles/{article_id}")
async def get_article(article_id: str):
    a = await Article.get(oid(article_id))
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
    a = await Article.get(oid(article_id))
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
    a = await Article.get(oid(article_id))
    if not a:
        raise HTTPException(404, "Article not found")
    await a.delete()


# ---- Users --------------------------------------------------------------------

@router.get("/users")
async def list_users(
    q: str | None = Query(None, max_length=80),
    role: Literal["user", "staff", "admin"] | None = None,
    page: int = Query(1, ge=1),
):
    filt = search(q, ["name", "email", "phone"])
    if role:
        filt["role"] = role
    query = User.find(filt)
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
    return page_of(items, total, page)


class RoleIn(BaseModel):
    role: Literal["user", "staff", "admin"]


@router.patch("/users/{user_id}/role", response_model=AdminUserOut)
async def set_role(user_id: str, body: RoleIn, me: User = Depends(require_admin)):
    """Make an account an employee (staff) or admin, or take that away."""
    user = await User.get(oid(user_id))
    if not user:
        raise HTTPException(404, "User not found")
    if user.id == me.id:
        raise HTTPException(409, "You cannot change your own role")
    if body.role in ("staff", "admin") and not user.is_verified:
        raise HTTPException(409, "This person must confirm their email address before joining the team")
    user.role = body.role
    await user.save()
    return AdminUserOut(
        id=str(user.id), name=user.name, email=user.email, phone=user.phone, role=user.role,
        is_verified=user.is_verified, created_at=user.created_at,
    )


# ---- Analytics ------------------------------------------------------------------

@router.get("/analytics")
async def analytics(days: int = Query(30)):
    """Bookings, callbacks and enquiries over time, how they were handled, and
    each team member's work, for the last `days` days (7, 30, 90 or 365; India dates)."""
    if days not in (7, 30, 90, 365):
        raise HTTPException(422, "Choose 7, 30, 90 or 365 days")
    return await build_analytics(days)
