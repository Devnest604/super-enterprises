from datetime import timedelta

from app.models import Lead
from app.routers.bookings import today_ist
from app.services.email import OUTBOX

from .test_admin import make_admin
from .test_bookings import verified_user

A = "/api/v1/admin"
TRIP = {
    "name": "Rahul Shetty",
    "phone": "9845000002",
    "email": "rahul@example.com",
    "trip_type": "custom",
    "destinations": "Bali and Singapore",
    "departure_city": "Mangaluru",
    "nights": 7,
    "adults": 2,
    "children": 1,
    "budget": "₹75,000 – ₹1,50,000",
    "needs": ["Flights", "Visa", " "],
    "interests": ["Beaches"],
    "message": "Honeymoon plus our daughter.",
}


async def test_trip_request_lands_in_the_inbox(client):
    start = (today_ist() + timedelta(days=60)).isoformat()
    OUTBOX.clear()
    r = await client.post("/api/v1/leads/trip-request", json={**TRIP, "start_date": start, "flexible_dates": True})
    assert r.status_code == 201, r.text
    lead = await Lead.find_one({"type": "trip_request"})
    assert lead.subject == "Custom trip: Bali and Singapore"
    assert lead.details["travellers"] == "2 adults, 1 child" and lead.details["needs"] == "Flights, Visa"
    assert lead.details["start_date"].endswith("(flexible)")
    assert [m for m in OUTBOX if "trip request" in m["Subject"]]

    for bad in (
        {"trip_type": "business"},  # needs a company
        {"trip_type": "group", "adults": 3, "children": 0},  # too few for a group
        {"trip_type": "holiday"},
        {"start_date": today_ist().isoformat()},
        {"destinations": ""},
    ):
        assert (await client.post("/api/v1/leads/trip-request", json={**TRIP, **bad})).status_code == 422, bad
    ok = await client.post("/api/v1/leads/trip-request", json={**TRIP, "trip_type": "business", "company": "Acme Ltd"})
    assert ok.status_code == 201


async def test_offer_banner_shows_only_inside_its_dates(client):
    assert (await client.get("/api/v1/offer-banner")).json() is None
    await verified_user(client)
    await make_admin(client)
    today = today_ist()
    offer = {"active": True, "message": "Summer sale on Kerala", "link_url": "/packages/india", "starts_on": today.isoformat()}
    r = await client.put(f"{A}/offer-banner", json=offer)
    assert r.status_code == 200 and r.json()["showing"] and r.json()["link_label"] == "View offers"
    assert (await client.get("/api/v1/offer-banner")).json()["message"] == "Summer sale on Kerala"

    later = {**offer, "starts_on": (today + timedelta(days=3)).isoformat()}
    assert (await client.put(f"{A}/offer-banner", json=later)).json()["showing"] is False
    assert (await client.get("/api/v1/offer-banner")).json() is None

    for bad in (
        {"link_url": "javascript:alert(1)"},
        {"link_url": "//evil.example.com"},
        {"message": ""},
        {"starts_on": today.isoformat(), "ends_on": (today - timedelta(days=1)).isoformat()},
    ):
        assert (await client.put(f"{A}/offer-banner", json={**offer, **bad})).status_code == 422, bad


async def test_articles_publish_link_out_and_delete(client):
    listed = (await client.get("/api/v1/articles")).json()
    assert listed and all(a["has_page"] for a in listed)
    slug = listed[0]["slug"]
    assert (await client.get(f"/api/v1/articles/{slug}")).json()["body"]

    await verified_user(client)
    await make_admin(client)
    news = {
        "kind": "news",
        "title": "New e-visa rules for Thailand",
        "slug": "thailand-e-visa-update",
        "summary": "Thailand has changed how Indian travellers apply. Here is the official notice.",
        "source_url": "https://www.example.gov/notice",
        "place": "Thailand",
        "status": "published",
    }
    r = await client.post(f"{A}/articles", json=news)
    assert r.status_code == 201, r.text
    created = r.json()
    assert created["source_name"] == "example.gov" and created["published_on"] == today_ist().isoformat()
    # A link-out update has no page of its own.
    assert (await client.get(f"/api/v1/articles/{news['slug']}")).status_code == 404
    [item] = (await client.get("/api/v1/articles", params={"kind": "news"})).json()
    assert item["has_page"] is False and item["source_url"] == news["source_url"]

    assert (await client.post(f"{A}/articles", json=news)).status_code == 409
    for bad in (
        {"source_url": "", "body": []},  # nothing to read
        {"source_url": "http://insecure.example.com"},
        {"image": "https://elsewhere.example.com/a.jpg"},
        {"slug": "Bad Slug"},
    ):
        assert (await client.post(f"{A}/articles", json={**news, "slug": "other-slug", **bad})).status_code == 422, bad

    # Drafts stay hidden.
    r = await client.put(f"{A}/articles/{created['id']}", json={**news, "status": "draft"})
    assert r.status_code == 200
    assert (await client.get("/api/v1/articles", params={"kind": "news"})).json() == []
    assert (await client.delete(f"{A}/articles/{created['id']}")).status_code == 204
    assert (await client.get(f"{A}/articles/{created['id']}")).status_code == 404
