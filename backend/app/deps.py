from beanie import PydanticObjectId
from bson.errors import InvalidId
from fastapi import Depends, HTTPException, Request

from app.models import User
from app.security import decode_token

ACCESS_COOKIE = "se_access"


async def get_current_user(request: Request) -> User:
    """Authenticates from the access-token cookie (or an `Authorization: Bearer` header)."""
    token = request.cookies.get(ACCESS_COOKIE)
    auth = request.headers.get("authorization", "")
    if not token and auth.lower().startswith("bearer "):
        token = auth[7:]
    payload = decode_token(token, "access") if token else None
    if not payload:
        raise HTTPException(401, "Not signed in")
    try:
        user = await User.get(PydanticObjectId(payload["sub"]))
    except (InvalidId, KeyError):
        user = None
    if not user or user.token_version != payload.get("ver"):
        raise HTTPException(401, "Session expired")
    return user


async def require_verified(user: User = Depends(get_current_user)) -> User:
    if not user.is_verified:
        raise HTTPException(403, "Please confirm your email address first")
    return user


async def require_staff(user: User = Depends(get_current_user)) -> User:
    """Employees and admins: the dashboard's enquiries, callbacks, bookings and follow-ups."""
    if user.role not in ("staff", "admin"):
        raise HTTPException(403, "Staff only")
    return user


async def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Admins only")
    return user
