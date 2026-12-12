"""Admin authentication.

Every `/api/admin/*` route depends on `require_admin`. A bearer token of the
form `dev:<email>` is accepted, and the email must be on the allowlist.
"""

from dataclasses import dataclass
from typing import Optional

from fastapi import Depends, Header, HTTPException, status

from ..config import Settings, get_settings


@dataclass
class AdminUser:
    email: str
    uid: str


def _verify_token(token: str) -> AdminUser:
    if not token.startswith("dev:"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token",
        )
    email = token[len("dev:"):].strip().lower()
    return AdminUser(email=email, uid=f"dev-{email}")


def require_admin(
    authorization: Optional[str] = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> AdminUser:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )
    token = authorization.split(" ", 1)[1].strip()

    user = _verify_token(token)

    if user.email not in settings.allowed_emails:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is not authorized for admin access",
        )
    return user
