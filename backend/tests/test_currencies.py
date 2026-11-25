from .test_admin import make_admin
from .test_bookings import verified_user

A = "/api/v1/admin/currencies"


async def test_public_board_lists_active_rates_in_order(client):
    rows = (await client.get("/api/v1/currencies")).json()
    assert [r["code"] for r in rows][:3] == ["USD", "AED", "SAR"]
    assert set(rows[0]) == {"code", "name", "country", "symbol", "buy", "sell", "updated_at"}


async def test_admin_edits_the_board(client):
    assert (await client.get(A)).status_code == 401
    await verified_user(client)
    assert (await client.put(A, json={"currencies": []})).status_code == 403
    await make_admin(client)

    board = (await client.get(A)).json()
    usd = next(c for c in board if c["code"] == "USD")
    aed = next(c for c in board if c["code"] == "AED")
    rows = [
        {**aed, "active": False},
        {**usd, "buy": 86.0, "sell": 88.0},
        {"code": "thb", "name": " Thai Baht ", "country": "Thailand", "symbol": "฿", "buy": 2.4, "sell": 2.6},
    ]
    r = await client.put(A, json={"currencies": rows})
    assert r.status_code == 200, r.text
    saved = r.json()
    assert [c["code"] for c in saved] == ["AED", "USD", "THB"]
    assert saved[2]["name"] == "Thai Baht"
    # Only the row whose rates changed gets a new timestamp.
    assert saved[0]["updated_at"] == aed["updated_at"] and saved[1]["updated_at"] != usd["updated_at"]

    public = (await client.get("/api/v1/currencies")).json()
    assert [c["code"] for c in public] == ["USD", "THB"] and public[0]["sell"] == 88.0

    for bad in (
        [{**rows[1], "buy": 90.0}],  # buying above selling
        [rows[1], rows[1]],  # duplicate code
        [{**rows[1], "code": "INR"}],
        [{**rows[1], "code": "US"}],
        [{**rows[1], "sell": 0}],
    ):
        assert (await client.put(A, json={"currencies": bad})).status_code == 422, bad
