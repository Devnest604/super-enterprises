"""Admin-written site content: the seasonal offer strip and travel guides/news."""

from datetime import date, datetime, timezone
from typing import Annotated, Literal

from beanie import Document, Indexed
from pydantic import Field


def _now() -> datetime:
    return datetime.now(timezone.utc)


OfferTone = Literal["terracotta", "olive", "espresso"]


class OfferBanner(Document):
    """The single offer strip shown above the header on every page, between
    `starts_on` and `ends_on` (India dates, inclusive) while `active`."""

    active: bool = False
    message: str = ""
    link_url: str = ""
    link_label: str = ""
    starts_on: date | None = None
    ends_on: date | None = None
    tone: OfferTone = "terracotta"
    updated_at: datetime = Field(default_factory=_now)

    class Settings:
        name = "offer_banner"


ArticleKind = Literal["guide", "news"]


class Article(Document):
    """A travel guide or news update. With `body` it opens as its own page;
    without one it links out to `source_url`."""

    slug: Annotated[str, Indexed(unique=True)]
    kind: ArticleKind = "guide"
    title: str
    summary: str
    body: list[str] = []  # paragraphs
    image: str | None = None
    place: str = ""  # country or city tag, e.g. "Dubai"
    source_name: str = ""
    source_url: str = ""
    status: Annotated[Literal["published", "draft"], Indexed()] = "draft"
    published_on: date = Field(default_factory=lambda: datetime.now(timezone.utc).date())
    created_at: datetime = Field(default_factory=_now)
    updated_at: datetime = Field(default_factory=_now)

    class Settings:
        name = "articles"
