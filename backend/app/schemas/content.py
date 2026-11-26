from datetime import date
from urllib.parse import urlparse

from pydantic import BaseModel, Field, field_validator, model_validator

from app.models.content import ArticleKind, OfferTone
from app.schemas.admin import IMAGE_HOSTS, SLUG_RE


def _check_link(v: str, *, internal_ok: bool) -> str:
    """'' or an https:// address; also a site path like /packages/india when `internal_ok`."""
    v = v.strip()
    if not v:
        return v
    if internal_ok and v.startswith("/") and not v.startswith("//"):
        return v
    u = urlparse(v)
    if u.scheme != "https" or not u.netloc:
        raise ValueError("Use a page on this site (starting with /) or a full https:// address" if internal_ok else "Use a full https:// address")
    return v


class OfferBannerIn(BaseModel):
    active: bool = False
    message: str = Field(default="", max_length=140)
    link_url: str = Field(default="", max_length=300)
    link_label: str = Field(default="", max_length=30)
    starts_on: date | None = None
    ends_on: date | None = None
    tone: OfferTone = "terracotta"

    @field_validator("message", "link_label")
    @classmethod
    def strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("link_url")
    @classmethod
    def link(cls, v: str) -> str:
        return _check_link(v, internal_ok=True)

    @model_validator(mode="after")
    def check(self):
        if self.active and len(self.message) < 5:
            raise ValueError("Write the offer message before switching the strip on")
        if self.link_url and not self.link_label:
            self.link_label = "View offers"
        if self.starts_on and self.ends_on and self.ends_on < self.starts_on:
            raise ValueError("The end date is before the start date")
        return self


class ArticleIn(BaseModel):
    kind: ArticleKind = "guide"
    title: str = Field(min_length=3, max_length=140)
    slug: str = Field(min_length=3, max_length=120)
    summary: str = Field(min_length=10, max_length=400)
    body: list[str] = Field(default=[], max_length=80)
    image: str | None = Field(default=None, max_length=500)
    place: str = Field(default="", max_length=60)
    source_name: str = Field(default="", max_length=80)
    source_url: str = Field(default="", max_length=500)
    status: str = Field(default="draft", pattern="^(published|draft)$")
    published_on: date | None = None

    @field_validator("title", "summary", "place", "source_name")
    @classmethod
    def strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("slug")
    @classmethod
    def slug_ok(cls, v: str) -> str:
        v = v.strip()
        if not SLUG_RE.match(v):
            raise ValueError("Slug: lowercase letters, numbers and single hyphens only")
        return v

    @field_validator("body")
    @classmethod
    def paragraphs(cls, v: list[str]) -> list[str]:
        out = [p.strip() for p in v if p and p.strip()]
        if any(len(p) > 5000 for p in out):
            raise ValueError("Keep each paragraph under 5,000 characters")
        return out

    @field_validator("image")
    @classmethod
    def image_host(cls, v: str | None) -> str | None:
        v = (v or "").strip()
        if not v:
            return None
        u = urlparse(v)
        if u.scheme != "https" or u.hostname not in IMAGE_HOSTS:
            raise ValueError(f"Image links must be https and from: {', '.join(IMAGE_HOSTS)}")
        return v

    @field_validator("source_url")
    @classmethod
    def source(cls, v: str) -> str:
        return _check_link(v, internal_ok=False)

    @model_validator(mode="after")
    def readable(self):
        if self.status == "published" and not self.body and not self.source_url:
            raise ValueError("Add the article text, or a source link for a news update, before publishing")
        if self.source_url and not self.source_name:
            self.source_name = urlparse(self.source_url).hostname.removeprefix("www.")
        return self
