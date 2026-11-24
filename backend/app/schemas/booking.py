from datetime import date, datetime, timedelta

from pydantic import BaseModel, Field

from app.models.booking import PackageSnapshot
from app.schemas.review import MyReview


def trip_ended(b, today: date) -> bool:
    """A confirmed trip can be reviewed from its last day onwards."""
    last_day = b.start_date + timedelta(days=max(b.package.duration_days, 1) - 1)
    return b.status == "confirmed" and last_day <= today


class BookingIn(BaseModel):
    package_slug: str = Field(max_length=120)
    start_date: date
    adults: int = Field(ge=1, le=20)
    children: int = Field(default=0, ge=0, le=10)
    special_requests: str | None = Field(default=None, max_length=1500)


class BookingOut(BaseModel):
    id: str
    ref: str
    package: PackageSnapshot
    start_date: date
    adults: int
    children: int
    special_requests: str | None
    currency: str
    estimated_total: int
    status: str
    admin_note: str | None
    can_cancel: bool
    can_review: bool = False
    review: MyReview | None = None
    created_at: datetime
    updated_at: datetime

    @classmethod
    def of(cls, b, today: date, review=None) -> "BookingOut":
        return cls(
            id=str(b.id),
            ref=b.ref,
            package=b.package,
            start_date=b.start_date,
            adults=b.adults,
            children=b.children,
            special_requests=b.special_requests,
            currency=b.currency,
            estimated_total=b.estimated_total,
            status=b.status,
            admin_note=b.admin_note,
            can_cancel=b.status in ("pending", "confirmed") and b.start_date > today,
            can_review=review is None and trip_ended(b, today),
            review=MyReview(rating=review.rating, status=review.status) if review else None,
            created_at=b.created_at,
            updated_at=b.updated_at,
        )
