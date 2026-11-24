import re
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

from app.models.booking import PackageSnapshot
from app.models.package import FAQ, Category, Hotel, ItineraryDay, PolicyRow, PriceOption, Service, Stay, TravelInfo

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
# Slugs that would clash with the fixed /packages/<category> listing pages.
RESERVED_SLUGS = {"umrah-hajj", "india", "international"}
# Must match images.remotePatterns in frontend/next.config.mjs, or the photos will not load.
IMAGE_HOSTS = ("images.unsplash.com", "res.cloudinary.com")


def _clean_list(items: list[str]) -> list[str]:
    return [s.strip() for s in items if s and s.strip()]


class PackageIn(BaseModel):
    """Everything an admin can edit. Ratings come from reviews, not from here."""

    title: str = Field(min_length=3, max_length=140)
    slug: str = Field(min_length=3, max_length=120)
    category: Category
    destination: str = Field(min_length=2, max_length=80)
    cities: list[str] = Field(default=[], max_length=30)
    travel_styles: list[str] = Field(default=[], max_length=20)
    duration_days: int = Field(ge=1, le=60)
    duration_nights: int = Field(ge=0, le=60)
    price: int = Field(ge=0, le=10_000_000)
    original_price: int | None = Field(default=None, ge=0, le=10_000_000)
    images: list[str] = Field(default=[], max_length=20)
    summary: str = Field(default="", max_length=1000)
    highlights: list[str] = Field(default=[], max_length=30)
    itinerary: list[ItineraryDay] = Field(default=[], max_length=60)
    inclusions: list[str] = Field(default=[], max_length=40)
    exclusions: list[str] = Field(default=[], max_length=40)
    know_before_you_go: list[str] = Field(default=[], max_length=30)
    faqs: list[FAQ] = Field(default=[], max_length=30)
    max_group_size: int | None = Field(default=None, ge=1, le=500)
    stays: list[Stay] = Field(default=[], max_length=20)
    services: list[Service] = Field(default=[], max_length=8)
    hotels: list[Hotel] = Field(default=[], max_length=20)
    price_options: list[PriceOption] = Field(default=[], max_length=10)
    min_travellers: int | None = Field(default=None, ge=1, le=100)
    cancellation_policy: list[PolicyRow] = Field(default=[], max_length=10)
    payment_policy: list[PolicyRow] = Field(default=[], max_length=10)
    terms: list[str] = Field(default=[], max_length=30)
    travel_info: TravelInfo = TravelInfo()
    featured: bool = False
    status: Literal["active", "draft", "archived"] = "draft"

    @field_validator("slug")
    @classmethod
    def check_slug(cls, v: str) -> str:
        v = v.strip().lower()
        if not SLUG_RE.match(v):
            raise ValueError("Slug may only use lower-case letters, numbers and single hyphens")
        if v in RESERVED_SLUGS:
            raise ValueError(f"“{v}” is reserved for a listing page; choose another slug")
        return v

    @field_validator("cities", "travel_styles", "highlights", "inclusions", "exclusions", "know_before_you_go", "terms")
    @classmethod
    def strip_items(cls, v: list[str]) -> list[str]:
        return _clean_list(v)

    @field_validator("images")
    @classmethod
    def check_images(cls, v: list[str]) -> list[str]:
        v = _clean_list(v)
        for url in v:
            host = url.removeprefix("https://").split("/", 1)[0] if url.startswith("https://") else ""
            if host not in IMAGE_HOSTS or len(url) > 1000:
                raise ValueError(f"Images must be https:// links from {' or '.join(IMAGE_HOSTS)}")
        return v

    @model_validator(mode="after")
    def check_consistency(self):
        if self.duration_nights > self.duration_days:
            raise ValueError("Nights cannot be more than days")
        if self.original_price is not None and self.original_price <= self.price:
            raise ValueError("The original (struck-through) price must be higher than the price")
        if self.status == "active" and not self.images:
            raise ValueError("Add at least one image before publishing")
        # Drop blank rows first, so they can't trip the checks below.
        self.stays = [s for s in self.stays if s.city.strip()]
        self.hotels = [h for h in self.hotels if h.city.strip() and h.name.strip()]
        self.price_options = [o for o in self.price_options if o.label.strip()]
        self.cancellation_policy = [r for r in self.cancellation_policy if r.when.strip() and r.charge.strip()]
        self.payment_policy = [r for r in self.payment_policy if r.when.strip() and r.charge.strip()]
        if self.min_travellers and self.max_group_size and self.min_travellers > self.max_group_size:
            raise ValueError("Minimum travellers cannot be more than the maximum")
        if sum(s.nights for s in self.stays) > self.duration_nights:
            raise ValueError("The route has more nights than the package")
        # Renumber days in order, so the itinerary always reads Day 1, 2, 3…
        self.itinerary = [
            ItineraryDay(
                day=i,
                title=d.title.strip(),
                description=d.description.strip(),
                city=d.city.strip(),
                activities=_clean_list(d.activities),
                meals=sorted(set(d.meals), key=["breakfast", "lunch", "dinner"].index),
                stay=d.stay.strip(),
            )
            for i, d in enumerate(self.itinerary, 1)
        ]
        self.services = list(dict.fromkeys(self.services))
        for key in ("documents", "packing", "etiquette", "health_safety"):
            setattr(self.travel_info, key, _clean_list(getattr(self.travel_info, key)))
        return self


class PackageStatusIn(BaseModel):
    status: Literal["active", "draft", "archived"]


class AdminBookingOut(BaseModel):
    id: str
    ref: str
    user_id: str
    package_id: str
    package: PackageSnapshot
    name: str
    email: str
    phone: str
    start_date: date
    adults: int
    children: int
    special_requests: str | None
    currency: str
    estimated_total: int
    status: str
    admin_note: str | None
    created_at: datetime
    updated_at: datetime

    @classmethod
    def of(cls, b) -> "AdminBookingOut":
        data = b.model_dump(exclude={"id", "revision_id", "user_id", "package_id"})
        return cls(id=str(b.id), user_id=str(b.user_id), package_id=str(b.package_id), **data)


class BookingUpdateIn(BaseModel):
    """Change the status and/or the note shown to the customer. Setting a
    status emails the customer; changing only the note does not."""

    status: Literal["confirmed", "declined", "cancelled"] | None = None
    admin_note: str | None = Field(default=None, max_length=1000)


class LeadUpdateIn(BaseModel):
    status: Literal["new", "contacted", "closed"]


class AdminUserOut(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    role: str
    is_verified: bool
    created_at: datetime
    bookings: int = 0
