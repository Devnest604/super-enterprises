from datetime import datetime, timezone
from typing import Annotated, Literal

from beanie import Document, Indexed
from pydantic import BaseModel, Field

Category = Literal["umrah-hajj", "india"]


class ItineraryDay(BaseModel):
    day: int
    title: str
    description: str


class FAQ(BaseModel):
    question: str
    answer: str


class Package(Document):
    title: str
    slug: Annotated[str, Indexed(unique=True)]
    category: Annotated[Category, Indexed()]
    destination: str
    cities: list[str] = []
    travel_styles: list[str] = []
    duration_days: int
    duration_nights: int
    # `price` is the final per-adult price shown to customers; `original_price`
    # is the optional struck-through price. Filters and sorting use `price`.
    price: int
    original_price: int | None = None
    images: list[str] = []
    summary: str = ""
    highlights: list[str] = []
    itinerary: list[ItineraryDay] = []
    inclusions: list[str] = []
    exclusions: list[str] = []
    know_before_you_go: list[str] = []
    faqs: list[FAQ] = []
    max_group_size: int | None = None
    featured: bool = False
    status: Literal["active", "draft", "archived"] = "active"
    rating_avg: float = 0
    rating_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "packages"
