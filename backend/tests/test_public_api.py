import pytest

pytestmark = pytest.mark.asyncio


async def test_health(client):
    r = await client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


async def test_filter_by_category_and_price(client):
    r = await client.get("/api/v1/packages", params={"category": "india", "max_price": 20000})
    data = r.json()
    assert r.status_code == 200
    assert data["total"] == 2  # Goa + Coorg in the seed
    assert all(p["category"] == "india" and p["price"] <= 20000 for p in data["items"])


async def test_search_matches_cities(client):
    r = await client.get("/api/v1/packages", params={"q": "munnar"})
    assert [p["slug"] for p in r.json()["items"]] == ["kerala-backwaters-and-hills"]


async def test_sort_price_asc(client):
    prices = [p["price"] for p in (await client.get("/api/v1/packages?sort=price_asc&page_size=48")).json()["items"]]
    assert prices == sorted(prices)


async def test_package_detail_and_404(client):
    assert (await client.get("/api/v1/packages/goa-beach-escape")).status_code == 200
    assert (await client.get("/api/v1/packages/nope")).status_code == 404


async def test_callback_lead(client):
    r = await client.post("/api/v1/leads/callback", json={"name": "Asha", "phone": "+91 98450 00000"})
    assert r.status_code == 201
    assert r.json()["status"] == "pending"


async def test_callback_rejects_bad_phone_and_honeypot(client):
    assert (await client.post("/api/v1/leads/callback", json={"name": "Asha", "phone": "abc"})).status_code == 422
    r = await client.post(
        "/api/v1/leads/callback", json={"name": "Bot", "phone": "9845000000", "website": "spam.example"}
    )
    assert r.status_code == 400


async def test_service_enquiry_requires_service_fields(client):
    base = {"name": "Ravi", "phone": "9845000000", "service_slug": "visa-assistance"}
    assert (await client.post("/api/v1/leads/service-enquiry", json=base)).status_code == 422
    ok = {**base, "details": {"country": "UAE", "visa_type": "Tourist", "unknown": "dropped"}}
    assert (await client.post("/api/v1/leads/service-enquiry", json=ok)).status_code == 201
