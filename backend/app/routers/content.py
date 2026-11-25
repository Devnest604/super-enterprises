"""Public site content written by admins: the offer strip and travel guides/news.
Admins edit both through routers/admin.py."""

from fastapi import APIRouter, HTTPException, Query

from app.models import Article, OfferBanner
from app.routers.bookings import today_ist

router = APIRouter(tags=["content"])

ARTICLE_LIST_FIELDS = {"slug", "kind", "title", "summary", "image", "place", "source_name", "source_url", "published_on"}


def offer_is_showing(o: OfferBanner | None) -> bool:
    if not o or not o.active or not o.message:
        return False
    today = today_ist()
    return (o.starts_on is None or o.starts_on <= today) and (o.ends_on is None or today <= o.ends_on)


@router.get("/offer-banner")
async def offer_banner():
    """The offer strip if it should show today, else null."""
    o = await OfferBanner.find_one()
    if not offer_is_showing(o):
        return None
    return o.model_dump(include={"message", "link_url", "link_label", "tone", "ends_on", "updated_at"})


@router.get("/articles")
async def list_articles(kind: str | None = Query(None, pattern="^(guide|news)$"), limit: int = Query(12, ge=1, le=60)):
    filt = {"status": "published"}
    if kind:
        filt["kind"] = kind
    rows = await Article.find(filt).sort([("published_on", -1), ("created_at", -1)]).limit(limit).to_list()
    # `has_page`: the card opens the article here; otherwise it links to the source.
    return [{**a.model_dump(include=ARTICLE_LIST_FIELDS), "has_page": bool(a.body)} for a in rows]


@router.get("/articles/{slug}")
async def get_article(slug: str):
    a = await Article.find_one({"slug": slug, "status": "published"})
    if not a or not a.body:
        raise HTTPException(404, "Article not found")
    return a.model_dump(exclude={"id", "revision_id", "status", "created_at"})
