import re
from datetime import timedelta



from app.limiter import limiter
from app.models import Booking, Package
from app.routers.bookings import today_ist
from app.services.email import OUTBOX, format_money

from .test_auth import USER, last_link, signup


B = "/api/v1/bookings"
SLUG = "kerala-backwaters-and-hills"  # seed price 28,500 per adult


def in_days(n: int) -> str:
    return (today_ist() + timedelta(days=n)).isoformat()


def request(**overrides):
    return {"package_slug": SLUG, "start_date": in_days(30), "adults": 2, "children": 1, **overrides}


async def verified_user(client, **overrides):
    OUTBOX.clear()
    await signup(client, **overrides)
    r = await client.post("/api/v1/auth/verify-email", json={"token": last_link("/verify-email")})
    assert r.status_code == 200
    OUTBOX.clear()


def sent_to(address: str):
    return [m for m in OUTBOX if m["To"] == address]


async def test_booking_needs_a_verified_account(client):
    assert (await client.post(B, json=request())).status_code == 401
    await signup(client)
    r = await client.post(B, json=request())
    assert r.status_code == 403 and "confirm your email" in r.json()["detail"]


async def test_create_booking_lists_it_and_sends_emails(client):
    await verified_user(client)
    r = await client.post(B, json=request(special_requests="  Wheelchair at the airport  "))
    assert r.status_code == 201, r.text
    b = r.json()
    assert re.fullmatch(r"SE-[A-Z2-9]{6}", b["ref"])
    assert b["status"] == "pending" and b["can_cancel"] is True
    assert b["estimated_total"] == 28500 * 2  # adults only; children are quoted by the agency
    assert b["package"]["title"] and b["package"]["slug"] == SLUG
    assert b["special_requests"] == "Wheelchair at the airport"

    stored = await Booking.find_one({"ref": b["ref"]})
    assert stored.phone == USER["phone"] and stored.email == "asha@example.com"

    mine = (await client.get(f"{B}/me")).json()
    assert [x["ref"] for x in mine] == [b["ref"]]

    [to_user] = sent_to("asha@example.com")
    assert b["ref"] in to_user["Subject"]
    [alert] = sent_to("desk@example.test")
    assert "New booking request" in alert["Subject"]
    assert USER["phone"] in alert.get_body(("plain",)).get_content()


async def test_booking_validation(client):
    await verified_user(client)
    assert (await client.post(B, json=request(start_date=in_days(0)))).status_code == 422
    assert (await client.post(B, json=request(start_date=in_days(800)))).status_code == 422
    assert (await client.post(B, json=request(adults=0))).status_code == 422
    assert (await client.post(B, json=request(children=11))).status_code == 422
    assert (await client.post(B, json=request(package_slug="no-such-trip"))).status_code == 404

    limiter.reset()  # the checks above used up this minute's 5 requests
    pkg = await Package.find_one({"slug": SLUG})
    pkg.max_group_size = 2
    await pkg.save()
    r = await client.post(B, json=request(adults=2, children=1))
    assert r.status_code == 422 and "up to 2" in r.json()["detail"]

    assert (await client.post(B, json=request(adults=1, children=0))).status_code == 201
    # Same package and date while the first is still open → duplicate.
    assert (await client.post(B, json=request(adults=1, children=0))).status_code == 409
    # Another date is fine.
    assert (await client.post(B, json=request(adults=1, children=0, start_date=in_days(60)))).status_code == 201


async def test_archived_package_cannot_be_booked(client):
    await verified_user(client)
    pkg = await Package.find_one({"slug": SLUG})
    pkg.status = "archived"
    await pkg.save()
    assert (await client.post(B, json=request())).status_code == 404


async def test_cancel_own_booking_only(client):
    await verified_user(client)
    booking = (await client.post(B, json=request())).json()

    # A second user cannot see or cancel it.
    await client.post("/api/v1/auth/logout")
    await verified_user(client, email="ravi@example.com")
    assert (await client.get(f"{B}/me")).json() == []
    assert (await client.patch(f"{B}/{booking['id']}/cancel")).status_code == 404
    assert (await client.patch(f"{B}/not-an-id/cancel")).status_code == 404

    await client.post("/api/v1/auth/logout")
    await client.post("/api/v1/auth/login", json={"email": USER["email"], "password": USER["password"]})
    OUTBOX.clear()
    r = await client.patch(f"{B}/{booking['id']}/cancel")
    assert r.status_code == 200 and r.json()["status"] == "cancelled" and r.json()["can_cancel"] is False
    assert "cancelled" in sent_to("desk@example.test")[0]["Subject"]
    assert (await client.patch(f"{B}/{booking['id']}/cancel")).status_code == 409
    # Once cancelled, the same date can be requested again.
    assert (await client.post(B, json=request())).status_code == 201


async def test_callback_alerts_the_agency(client):
    OUTBOX.clear()
    r = await client.post("/api/v1/leads/callback", json={"name": "Fathima", "phone": "9845000000"})
    assert r.status_code == 201
    [alert] = sent_to("desk@example.test")
    assert "callback" in alert["Subject"].lower()


def test_format_money_uses_indian_grouping():
    assert format_money(950, "INR") == "₹950"
    assert format_money(28500, "INR") == "₹28,500"
    assert format_money(650000, "INR") == "₹6,50,000"
    assert format_money(12500000, "INR") == "₹1,25,00,000"
    assert format_money(1250, "USD") == "USD 1,250"
