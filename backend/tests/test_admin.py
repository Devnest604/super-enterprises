from app.models import Package, User
from app.services.email import OUTBOX

from .test_auth import USER
from .test_bookings import B, SLUG, request, sent_to, verified_user

A = "/api/v1/admin"

NEW_PACKAGE = {
    "title": "Coorg Coffee Trails",
    "slug": "coorg-coffee-trails",
    "category": "india",
    "destination": "Karnataka",
    "cities": ["Madikeri", " ", "Kushalnagar"],
    "duration_days": 3,
    "duration_nights": 2,
    "price": 12000,
    "original_price": 14000,
    "images": ["https://images.unsplash.com/photo-coorg"],
    "itinerary": [
        {"day": 5, "title": "Arrive", "description": "Check in."},
        {"day": 9, "title": "Estates", "description": "Plantation walk."},
    ],
    "status": "draft",
}


async def make_admin(client, email=USER["email"]):
    user = await User.find_one({"email": email.lower()})
    user.role = "admin"
    await user.save()


async def admin_with_booking(client):
    """A customer with one booking request, then an admin signed in."""
    await verified_user(client)
    booking = (await client.post(B, json=request())).json()
    await client.post("/api/v1/auth/logout")
    await verified_user(client, email="desk.admin@example.com")
    await make_admin(client, "desk.admin@example.com")
    return booking


async def test_admin_routes_need_an_admin(client):
    assert (await client.get(f"{A}/stats")).status_code == 401
    await verified_user(client)
    for path in ("/stats", "/bookings", "/leads", "/packages", "/users"):
        assert (await client.get(f"{A}{path}")).status_code == 403
    await make_admin(client)
    assert (await client.get(f"{A}/stats")).status_code == 200


async def test_confirm_booking_emails_the_customer(client):
    booking = await admin_with_booking(client)

    stats = (await client.get(f"{A}/stats")).json()
    assert stats["bookings_pending"] == 1 and stats["users"] == 2
    listed = (await client.get(f"{A}/bookings", params={"status": "pending", "q": booking["ref"]})).json()
    assert listed["total"] == 1 and listed["items"][0]["email"] == "asha@example.com"

    OUTBOX.clear()
    r = await client.patch(f"{A}/bookings/{booking['id']}", json={"status": "confirmed", "admin_note": "  Hotel near the beach.  "})
    assert r.status_code == 200 and r.json()["status"] == "confirmed" and r.json()["admin_note"] == "Hotel near the beach."
    [mail] = sent_to("asha@example.com")
    assert "confirmed" in mail["Subject"] and "Hotel near the beach." in mail.get_body(("plain",)).get_content()

    # A note-only change sends no email; illegal moves are refused.
    OUTBOX.clear()
    assert (await client.patch(f"{A}/bookings/{booking['id']}", json={"admin_note": "Pickup 6 am"})).status_code == 200
    assert OUTBOX == []
    assert (await client.patch(f"{A}/bookings/{booking['id']}", json={"status": "declined"})).status_code == 409
    assert (await client.patch(f"{A}/bookings/{booking['id']}", json={"status": "cancelled"})).status_code == 200
    assert (await client.patch(f"{A}/bookings/{booking['id']}", json={"status": "confirmed"})).status_code == 409
    assert (await client.patch(f"{A}/bookings/not-an-id", json={"status": "confirmed"})).status_code == 404

    # The customer sees the note and the new status.
    await client.post("/api/v1/auth/logout")
    await client.post("/api/v1/auth/login", json={"email": USER["email"], "password": USER["password"]})
    [mine] = (await client.get(f"{B}/me")).json()
    assert mine["status"] == "cancelled" and mine["admin_note"] == "Pickup 6 am"


async def test_package_create_edit_and_archive(client):
    await verified_user(client)
    await make_admin(client)

    r = await client.post(f"{A}/packages", json=NEW_PACKAGE)
    assert r.status_code == 201, r.text
    pkg = r.json()
    assert pkg["cities"] == ["Madikeri", "Kushalnagar"]
    assert [d["day"] for d in pkg["itinerary"]] == [1, 2]
    # Drafts are not public.
    assert (await client.get(f"/api/v1/packages/{NEW_PACKAGE['slug']}")).status_code == 404

    assert (await client.post(f"{A}/packages", json=NEW_PACKAGE)).status_code == 409
    for bad in (
        {"slug": "Bad Slug"},
        {"slug": "india"},
        {"duration_nights": 4},
        {"original_price": 9000},
        {"images": ["http://images.unsplash.com/a.jpg"]},
        {"images": ["https://elsewhere.example.com/a.jpg"]},
        {"images": [], "status": "active"},
    ):
        assert (await client.post(f"{A}/packages", json={**NEW_PACKAGE, "slug": "other-slug", **bad})).status_code == 422, bad

    r = await client.put(f"{A}/packages/{pkg['id']}", json={**NEW_PACKAGE, "price": 11000, "status": "active"})
    assert r.status_code == 200 and r.json()["price"] == 11000
    public = (await client.get(f"/api/v1/packages/{NEW_PACKAGE['slug']}")).json()
    assert public["price"] == 11000

    # Taking another package's slug is refused.
    assert (await client.put(f"{A}/packages/{pkg['id']}", json={**NEW_PACKAGE, "slug": SLUG})).status_code == 409

    r = await client.patch(f"{A}/packages/{pkg['id']}/status", json={"status": "archived"})
    assert r.status_code == 200
    assert (await client.get(f"/api/v1/packages/{NEW_PACKAGE['slug']}")).status_code == 404
    listed = (await client.get(f"{A}/packages", params={"status": "archived"})).json()
    assert [p["slug"] for p in listed] == [NEW_PACKAGE["slug"]]
    assert await Package.find({"status": "active"}).count() > 0


async def test_leads_inbox_and_users(client):
    await client.post("/api/v1/leads/callback", json={"name": "Fathima", "phone": "9845000000"})
    await client.post("/api/v1/leads/contact", json={"name": "Ravi", "phone": "9845000001", "email": "ravi@example.com", "subject": "Kerala trip", "message": "Please call me about Kerala."})
    await verified_user(client)
    await make_admin(client)

    leads = (await client.get(f"{A}/leads", params={"status": "new"})).json()
    assert leads["total"] == 2
    callback = next(x for x in leads["items"] if x["type"] == "callback")
    r = await client.patch(f"{A}/leads/{callback['id']}", json={"status": "contacted"})
    assert r.status_code == 200 and r.json()["status"] == "contacted"
    assert (await client.get(f"{A}/leads", params={"status": "new"})).json()["total"] == 1
    assert (await client.patch(f"{A}/leads/{callback['id']}", json={"status": "spam"})).status_code == 422

    users = (await client.get(f"{A}/users", params={"q": "asha"})).json()
    assert users["total"] == 1 and users["items"][0]["role"] == "admin" and "password_hash" not in users["items"][0]
