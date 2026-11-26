from datetime import timedelta

from app.models import Booking, Package
from app.routers.bookings import today_ist
from app.routers.reviews import public_name
from app.services.email import OUTBOX

from .test_admin import make_admin
from .test_auth import USER
from .test_bookings import B, SLUG, request, sent_to, verified_user

R = "/api/v1/reviews"
GOOD = {"rating": 4, "title": "Lovely houseboat", "comment": "Our guide was patient with the children and the food was excellent."}


async def finished_trip(client, status="confirmed", days_ago=30):
    """A booking for the signed-in user whose trip is over."""
    booking = (await client.post(B, json=request())).json()
    doc = await Booking.get(booking["id"])
    doc.status = status
    doc.start_date = today_ist() - timedelta(days=days_ago)
    await doc.save()
    return booking["id"]


async def test_review_only_after_a_confirmed_finished_trip(client):
    await verified_user(client)
    pending = await finished_trip(client, status="pending")
    assert (await client.post(R, json={**GOOD, "booking_id": pending})).status_code == 409

    upcoming = (await client.post(B, json=request(start_date=(today_ist() + timedelta(days=90)).isoformat()))).json()["id"]
    doc = await Booking.get(upcoming)
    doc.status = "confirmed"
    await doc.save()
    assert (await client.post(R, json={**GOOD, "booking_id": upcoming})).status_code == 409

    done = await finished_trip(client, days_ago=60)
    mine = {b["id"]: b for b in (await client.get(f"{B}/me")).json()}
    assert mine[done]["can_review"] is True and mine[upcoming]["can_review"] is False

    assert (await client.post(R, json={**GOOD, "booking_id": done, "comment": "Too short"})).status_code == 422
    assert (await client.post(R, json={**GOOD, "booking_id": done, "rating": 6})).status_code == 422

    OUTBOX.clear()
    r = await client.post(R, json={**GOOD, "booking_id": done})
    assert r.status_code == 201 and r.json() == {"rating": 4, "status": "pending"}
    assert "review" in sent_to("desk@example.test")[0]["Subject"].lower()
    assert (await client.post(R, json={**GOOD, "booking_id": done})).status_code == 409
    mine = {b["id"]: b for b in (await client.get(f"{B}/me")).json()}
    assert mine[done]["can_review"] is False and mine[done]["review"]["status"] == "pending"

    # Someone else's booking looks missing.
    await client.post("/api/v1/auth/logout")
    await verified_user(client, email="ravi@example.com")
    assert (await client.post(R, json={**GOOD, "booking_id": done})).status_code == 404


async def test_approval_publishes_and_sets_the_rating(client):
    await verified_user(client)
    booking_id = await finished_trip(client)
    await client.post(R, json={**GOOD, "booking_id": booking_id})
    # Pending reviews are not public.
    assert (await client.get(f"/api/v1/packages/{SLUG}/reviews")).json() == []

    await make_admin(client)
    [pending] = (await client.get("/api/v1/admin/reviews", params={"status": "pending"})).json()["items"]
    assert (await client.get("/api/v1/admin/overview")).json()["reviews_pending"] == 1
    # Must be approved before it can be featured.
    assert (await client.patch(f"/api/v1/admin/reviews/{pending['id']}", json={"featured": True})).status_code == 409

    r = await client.patch(f"/api/v1/admin/reviews/{pending['id']}", json={"status": "approved", "featured": True})
    assert r.status_code == 200 and r.json()["featured"] is True
    [public] = (await client.get(f"/api/v1/packages/{SLUG}/reviews")).json()
    assert public["author_name"] == "Asha R." and public["rating"] == 4 and "user_id" not in public
    pkg = await Package.find_one({"slug": SLUG})
    assert (pkg.rating_avg, pkg.rating_count) == (4, 1)
    assert [x["id"] for x in (await client.get(f"{R}/featured")).json()] == [pending["id"]]

    # Hiding removes it everywhere and resets the rating.
    r = await client.patch(f"/api/v1/admin/reviews/{pending['id']}", json={"status": "hidden"})
    assert r.json()["featured"] is False
    assert (await client.get(f"/api/v1/packages/{SLUG}/reviews")).json() == []
    assert (await client.get(f"{R}/featured")).json() == []
    pkg = await Package.find_one({"slug": SLUG})
    assert pkg.rating_count == 0
    assert (await client.patch(f"/api/v1/admin/reviews/{pending['id']}", json={"status": "deleted"})).status_code == 422


def test_public_name():
    assert public_name(USER["name"]) == "Asha R."
    assert public_name("Fathima") == "Fathima"
    assert public_name("  ") == "Traveller"
