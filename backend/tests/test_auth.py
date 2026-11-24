import re

import pytest

from app.services.email import OUTBOX

pytestmark = pytest.mark.asyncio

A = "/api/v1/auth"
USER = {"name": "Asha Rao", "email": "Asha@Example.com", "phone": "+91 98450 00000", "password": "travel2026"}


def last_link(path: str) -> str:
    """Token from the most recent email containing a link to `path`."""
    for msg in reversed(OUTBOX):
        m = re.search(rf"{path}\?token=([\w\-.]+)", msg.get_body(("plain",)).get_content())
        if m:
            return m.group(1)
    raise AssertionError(f"no email with {path}")


async def signup(client, **overrides):
    return await client.post(f"{A}/signup", json={**USER, **overrides})


async def test_signup_signs_in_and_sends_verification(client):
    OUTBOX.clear()
    r = await signup(client)
    assert r.status_code == 201
    body = r.json()
    assert body["email"] == "asha@example.com" and body["is_verified"] is False
    assert "password_hash" not in body
    me = await client.get(f"{A}/me")
    assert me.status_code == 200 and me.json()["name"] == "Asha Rao"
    assert last_link("/verify-email")


async def test_signup_rejects_duplicate_and_weak_password(client):
    await signup(client)
    assert (await signup(client, email="ASHA@example.com")).status_code == 409
    assert (await signup(client, email="b@example.com", password="short1")).status_code == 422
    assert (await signup(client, email="c@example.com", password="lettersonly")).status_code == 422


async def test_login_logout_and_wrong_password(client):
    await signup(client)
    await client.post(f"{A}/logout")
    assert (await client.get(f"{A}/me")).status_code == 401
    assert (await client.post(f"{A}/login", json={"email": USER["email"], "password": "wrong-pass1"})).status_code == 401
    assert (await client.post(f"{A}/login", json={"email": "nobody@example.com", "password": "travel2026"})).status_code == 401
    r = await client.post(f"{A}/login", json={"email": "asha@example.com", "password": USER["password"]})
    assert r.status_code == 200
    assert (await client.get(f"{A}/me")).status_code == 200


async def test_refresh_issues_new_access_token(client):
    await signup(client)
    client.cookies.delete("se_access")  # simulate the 15-minute token expiring
    assert (await client.get(f"{A}/me")).status_code == 401
    assert (await client.post(f"{A}/refresh")).status_code == 200
    assert (await client.get(f"{A}/me")).status_code == 200


async def test_verify_email(client):
    OUTBOX.clear()
    await signup(client)
    assert (await client.post(f"{A}/verify-email", json={"token": "garbage"})).status_code == 400
    r = await client.post(f"{A}/verify-email", json={"token": last_link("/verify-email")})
    assert r.status_code == 200 and r.json()["is_verified"] is True


async def test_password_reset_is_single_use_and_revokes_sessions(client):
    OUTBOX.clear()
    await signup(client)
    old_refresh = client.cookies.get("se_refresh")
    # Unknown emails get the same response and no email.
    assert (await client.post(f"{A}/forgot-password", json={"email": "nobody@example.com"})).status_code == 204
    assert (await client.post(f"{A}/forgot-password", json={"email": USER["email"]})).status_code == 204
    token = last_link("/reset-password")

    assert (await client.post(f"{A}/reset-password", json={"token": token, "password": "newpass2026"})).status_code == 204
    assert (await client.post(f"{A}/reset-password", json={"token": token, "password": "again2026x"})).status_code == 400

    # Old session is revoked; old password no longer works; new one does.
    assert (await client.get(f"{A}/me")).status_code == 401
    client.cookies.set("se_refresh", old_refresh)
    assert (await client.post(f"{A}/refresh")).status_code == 401
    assert (await client.post(f"{A}/login", json={"email": USER["email"], "password": USER["password"]})).status_code == 401
    r = await client.post(f"{A}/login", json={"email": USER["email"], "password": "newpass2026"})
    assert r.status_code == 200 and r.json()["is_verified"] is True


async def test_update_profile_and_change_password(client):
    await signup(client)
    r = await client.patch(f"{A}/me", json={"name": "Asha R.", "phone": "9845011111"})
    assert r.status_code == 200 and r.json()["name"] == "Asha R."
    bad = await client.post(f"{A}/change-password", json={"current_password": "nope12345", "new_password": "fresh2026"})
    assert bad.status_code == 400
    ok = await client.post(f"{A}/change-password", json={"current_password": USER["password"], "new_password": "fresh2026"})
    assert ok.status_code == 200
    assert (await client.get(f"{A}/me")).status_code == 200  # this session survives
