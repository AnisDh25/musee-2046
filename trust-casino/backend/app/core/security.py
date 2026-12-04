"""Minimal HS256 identity token adapter for a host app to call or share."""

import base64
import hashlib
import hmac
import json
import time

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from backend.app.core.config import settings

bearer = HTTPBearer(auto_error=False)


def _b64url(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")


def issue_identity_token(user_id: str, *, expires_in: int = 3600) -> str:
    if not settings.auth_secret or len(settings.auth_secret.encode()) < 32:
        raise RuntimeError("TRUST_CASINO_AUTH_SECRET must contain at least 32 bytes.")
    if not user_id or len(user_id) > 160 or expires_in < 1 or expires_in > 86400:
        raise ValueError("Invalid token identity or lifetime.")
    header = _b64url(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    payload = _b64url(json.dumps({"sub": user_id, "iss": "trust-casino", "exp": int(time.time()) + expires_in},
                                  separators=(",", ":")).encode())
    message = f"{header}.{payload}".encode("ascii")
    signature = hmac.new(settings.auth_secret.encode(), message, hashlib.sha256).digest()
    return f"{header}.{payload}.{_b64url(signature)}"


def verify_identity_token(token: str) -> str:
    try:
        header_part, payload_part, signature_part = token.split(".")
        message = f"{header_part}.{payload_part}".encode("ascii")
        expected = _b64url(hmac.new(settings.auth_secret.encode(), message, hashlib.sha256).digest())
        if not hmac.compare_digest(signature_part, expected):
            raise ValueError("invalid signature")
        header = json.loads(base64.urlsafe_b64decode(header_part + "=" * (-len(header_part) % 4)))
        payload = json.loads(base64.urlsafe_b64decode(payload_part + "=" * (-len(payload_part) % 4)))
        if header != {"alg": "HS256", "typ": "JWT"}:
            raise ValueError("unsupported token header")
        if payload.get("iss") != "trust-casino" or int(payload.get("exp", 0)) <= int(time.time()):
            raise ValueError("expired or invalid token")
        user_id = payload.get("sub")
        if not isinstance(user_id, str) or not user_id or len(user_id) > 160:
            raise ValueError("invalid subject")
        return user_id
    except Exception as exc:
        raise ValueError("Invalid or expired bearer token.") from exc


def get_current_user_id(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)) -> str:
    if not settings.auth_secret or len(settings.auth_secret.encode()) < 32:
        raise HTTPException(status_code=503, detail={"status": "MODEL_UNAVAILABLE",
                            "message": "Authentication integration is not configured."})
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bearer authentication required.",
                            headers={"WWW-Authenticate": "Bearer"})
    try:
        return verify_identity_token(credentials.credentials)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired bearer token.",
                            headers={"WWW-Authenticate": "Bearer"})
