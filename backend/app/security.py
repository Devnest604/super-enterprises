"""Password hashing (Argon2) and signed JWTs for sessions and one-time links."""

from datetime import datetime, timedelta, timezone
from typing import Literal

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from app.config import get_settings

Purpose = Literal["access", "refresh", "verify", "reset"]
_ph = PasswordHasher()
_ALG = "HS256"


def hash_password(password: str) -> str:
    return _ph.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _ph.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


# A real hash to compare against when the email is unknown, so login timing
# does not reveal which emails have accounts.
DUMMY_HASH = hash_password("not-a-real-password")


def create_token(user_id: str, purpose: Purpose, ttl: timedelta, version: int = 0) -> str:
    now = datetime.now(timezone.utc)
    payload = {"sub": user_id, "typ": purpose, "ver": version, "iat": now, "exp": now + ttl}
    return jwt.encode(payload, get_settings().jwt_secret, algorithm=_ALG)


def decode_token(token: str, purpose: Purpose) -> dict | None:
    """Returns the payload, or None if the token is invalid, expired or of another purpose."""
    try:
        payload = jwt.decode(token, get_settings().jwt_secret, algorithms=[_ALG])
    except jwt.PyJWTError:
        return None
    return payload if payload.get("typ") == purpose else None
