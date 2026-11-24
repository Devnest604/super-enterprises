from datetime import date, datetime

from pydantic import BaseModel, Field, field_validator


class ReviewIn(BaseModel):
    booking_id: str = Field(max_length=40)
    rating: int = Field(ge=1, le=5)
    title: str | None = Field(default=None, max_length=80)
    comment: str = Field(max_length=1500)

    @field_validator("comment")
    @classmethod
    def long_enough(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 20:
            raise ValueError("Please write at least 20 characters about your trip")
        return v

    @field_validator("title")
    @classmethod
    def clean_title(cls, v: str | None) -> str | None:
        return (v or "").strip() or None


class ReviewOut(BaseModel):
    """What the public sees."""

    id: str
    author_name: str
    rating: int
    title: str | None
    comment: str
    travelled_on: date
    package_slug: str
    package_title: str
    created_at: datetime

    @classmethod
    def of(cls, r) -> "ReviewOut":
        return cls(
            id=str(r.id), author_name=r.author_name, rating=r.rating, title=r.title, comment=r.comment,
            travelled_on=r.travelled_on, package_slug=r.package_slug, package_title=r.package_title, created_at=r.created_at,
        )


class AdminReviewOut(ReviewOut):
    booking_id: str
    status: str
    featured: bool

    @classmethod
    def of(cls, r) -> "AdminReviewOut":
        return cls(**ReviewOut.of(r).model_dump(), booking_id=str(r.booking_id), status=r.status, featured=r.featured)


class ReviewUpdateIn(BaseModel):
    status: str | None = Field(default=None, pattern="^(approved|hidden)$")
    featured: bool | None = None


class MyReview(BaseModel):
    """Shown on the traveller's own booking card."""

    rating: int
    status: str
