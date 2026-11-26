"""The employee dashboard: staff permissions, follow-ups, notes, customers,
team roles, analytics and package delete."""

from datetime import datetime, timedelta, timezone

from app.models import User

from .test_auth import USER
from .test_bookings import B, SLUG, request, verified_user

A = "/api/v1/admin"
STAFF = {"name": "Ravi Kumar", "email": "ravi.staff@example.com", "phone": "9845011111"}


async def sign_in(client, email):
    await client.post("/api/v1/auth/logout")
    r = await client.post("/api/v1/auth/login", json={"email": email, "password": USER["password"]})
    assert r.status_code == 200, r.text


async def set_role(email, role):
    user = await User.find_one({"email": email.lower()})
    user.role = role
    await user.save()
    return user


async def setup_team(client):
    """An admin (Asha) and an employee (Ravi), plus a callback and a contact message."""
    await client.post("/api/v1/leads/callback", json={"name": "Fathima", "phone": "98450 00000"})
    await client.post(
        "/api/v1/leads/contact",
        json={"name": "Imran", "phone": "9845000001", "email": "imran@example.com", "subject": "Dubai", "message": "Please call me about Dubai."},
    )
    await verified_user(client)
    await set_role(USER["email"], "admin")
    await client.post("/api/v1/auth/logout")
    await verified_user(client, **STAFF)
    staff = await set_role(STAFF["email"], "staff")
    return staff


async def test_staff_follow_up_flow(client):
    staff = await setup_team(client)

    # Employees see the work, not the website content, team or analytics.
    assert (await client.get(f"{A}/overview")).status_code == 200
    for path in ("/packages", "/users", "/analytics", "/currencies", "/articles"):
        assert (await client.get(f"{A}{path}")).status_code == 403, path

    [callback] = (await client.get(f"{A}/leads", params={"group": "callbacks"})).json()["items"]
    assert callback["follow"]["status"] == "pending"
    r = await client.post(f"{A}/cases/leads/{callback['id']}/take")
    assert r.status_code == 200 and r.json()["follow"]["assigned_name"] == "Ravi Kumar"
    assert r.json()["follow"]["status"] == "in_progress"

    due = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    r = await client.post(f"{A}/cases/leads/{callback['id']}/notes", json={"text": "Called, no answer", "channel": "Phone call", "due_at": due})
    assert r.status_code == 200 and r.json()["follow"]["first_contact_at"]
    mine = (await client.get(f"{A}/overview", params={"mine": True})).json()
    assert [d["id"] for d in mine["due"]] == [callback["id"]]
    assert [d["id"] for d in (await client.get(f"{A}/follow-ups")).json()] == [callback["id"]]

    assert (await client.post(f"{A}/cases/leads/{callback['id']}/close", json={"via": "Other"})).status_code == 422
    r = await client.post(f"{A}/cases/leads/{callback['id']}/close", json={"via": "Other", "other": "Closed in WhatsApp", "note": "Sent Kerala options"})
    f = r.json()["follow"]
    assert f["status"] == "closed" and f["closed_by_name"] == "Ravi Kumar" and f["closed_via"] == "Closed in WhatsApp" and f["due_at"] is None
    assert (await client.post(f"{A}/cases/leads/{callback['id']}/notes", json={"text": "x"})).status_code == 409
    assert (await client.get(f"{A}/overview")).json()["closed_via"] == {"Closed in WhatsApp": 1}

    # Employees cannot reassign or write notes; they read shared notes only.
    [contact] = (await client.get(f"{A}/leads", params={"group": "enquiries"})).json()["items"]
    assert (await client.post(f"{A}/cases/leads/{contact['id']}/assign", json={"user_id": None})).status_code == 403
    assert (await client.post(f"{A}/notes", json={"title": "Mine"})).status_code == 403

    # The admin assigns the other case to Ravi and writes notes.
    await sign_in(client, USER["email"])
    r = await client.post(f"{A}/cases/leads/{contact['id']}/assign", json={"user_id": str(staff.id)})
    assert r.json()["follow"]["assigned_name"] == "Ravi Kumar"
    assert (await client.post(f"{A}/notes", json={"title": "Houseboats full in December", "shared": True, "pinned": True})).status_code == 201
    assert (await client.post(f"{A}/notes", json={"body": "Private reminder", "color": "yellow"})).status_code == 201
    assert (await client.post(f"{A}/notes", json={"title": " "})).status_code == 422
    assert len((await client.get(f"{A}/notes")).json()) == 2

    stats = (await client.get(f"{A}/analytics", params={"days": 30})).json()
    assert stats["totals"]["callbacks"] == 1 and stats["callbacks_by_member"] == [{"name": "Ravi Kumar", "count": 1}]
    ravi = next(p for p in stats["team"] if p["name"] == "Ravi Kumar")
    assert ravi["closed"] == 1 and ravi["taken"] == 2 and ravi["avg_first_contact_hours"] is not None

    # Ravi sees only the shared note, and the case the admin gave him.
    await sign_in(client, STAFF["email"])
    assert [n["title"] for n in (await client.get(f"{A}/notes")).json()] == ["Houseboats full in December"]
    assert (await client.get(f"{A}/leads", params={"assigned": "me", "case": "open"})).json()["total"] == 1
    # He can reopen the case he closed.
    assert (await client.post(f"{A}/cases/leads/{callback['id']}/reopen")).json()["follow"]["status"] == "in_progress"


async def test_customer_history_roles_and_package_delete(client):
    await setup_team(client)
    await sign_in(client, USER["email"])
    booking = (await client.post(B, json=request())).json()

    found = (await client.get(f"{A}/customers", params={"q": "9845000000"})).json()
    assert found[0]["enquiries"] == 1 and found[0]["bookings"] == 1 and found[0]["account"]
    history = (await client.get(f"{A}/customers/+91 98450-00000")).json()
    assert len(history["leads"]) == 1 and history["bookings"][0]["ref"] == booking["ref"]

    # Staff may confirm a booking; the follow-up log records who did it.
    await sign_in(client, STAFF["email"])
    r = await client.patch(f"{A}/bookings/{booking['id']}", json={"status": "confirmed"})
    assert r.status_code == 200 and r.json()["follow"]["notes"][-1]["by_name"] == "Ravi Kumar"

    # Analytics: the callback from the same phone became a booking request, now confirmed.
    await sign_in(client, USER["email"])
    stats = (await client.get(f"{A}/analytics", params={"days": 7})).json()
    assert [s["value"] for s in stats["funnel"]] == [2, 1, 1]
    assert stats["summary"]["requests"] == 3 and stats["summary"]["confirmed"] == 1
    assert stats["summary"]["confirmed_value"] == booking["estimated_total"]
    assert stats["previous"]["requests"] == 0
    assert sum(s["requests"] for s in stats["series"]) == 3 and len(stats["series"]) == 7
    assert [b["value"] for b in stats["backlog"]] == [3, 0, 0, 0]
    assert sum(stats["bookings_by_category"].values()) == 1 and stats["top_destinations"][0]["count"] == 1
    # Confirming is not a first contact (only a note is), so all three still await one.
    assert stats["response"]["contacted"] == 0 and stats["response"]["not_contacted"] == 3
    assert (await client.get(f"{A}/analytics", params={"days": 14})).status_code == 422

    # Team roles: only admins, never their own, only verified accounts.
    me = await User.find_one({"email": USER["email"].lower()})
    staff = await User.find_one({"email": STAFF["email"]})
    assert (await client.patch(f"{A}/users/{me.id}/role", json={"role": "user"})).status_code == 409
    assert (await client.patch(f"{A}/users/{staff.id}/role", json={"role": "user"})).json()["role"] == "user"
    assert [u["name"] for u in (await client.get(f"{A}/users", params={"role": "admin"})).json()["items"]] == ["Asha Rao"]

    # A booked package cannot be deleted; an unbooked one can.
    [booked] = (await client.get(f"{A}/packages", params={"q": SLUG})).json()
    assert (await client.delete(f"{A}/packages/{booked['id']}")).status_code == 409
    other = next(p for p in (await client.get(f"{A}/packages")).json() if p["slug"] != SLUG)
    assert (await client.delete(f"{A}/packages/{other['id']}")).status_code == 204
    assert (await client.get(f"{A}/packages/{other['id']}")).status_code == 404
