"""Authenticated RBAC & Cryptographic Attestation Middleware for FastAPI.

Supports:
1. Static high-entropy Bearer API token (DCR_API_BEARER_TOKEN -> grants supervisor/admin access)
2. Signed HMAC-SHA256 Role Tokens: `dcr.<role>.<actor>.<unix_exp>.<hex_hmac_sha256>`
   verified in constant time (`hmac.compare_digest`).

Roles hierarchy:
- viewer (1) < reviewer (2) < supervisor (3) < admin (4)

Set DCR_AUTH_REQUIRED=true in production (or configure DCR_API_BEARER_TOKEN) to enforce
strict 401/403 authentication on every /api/v1/* endpoint.
"""

from __future__ import annotations

import hashlib
import hmac
import os
import time
from dataclasses import dataclass

from fastapi import Header, HTTPException


ROLE_RANK: dict[str, int] = {
    "viewer": 1,
    "reviewer": 2,
    "supervisor": 3,
    "admin": 4,
}


@dataclass(frozen=True)
class AuthenticatedActor:
    actor_id: str
    role: str
    auth_mode: str


def _is_auth_required() -> bool:
    """Fail-closed by default; open local-dev mode requires explicit DCR_AUTH_REQUIRED=false."""
    explicit = os.getenv("DCR_AUTH_REQUIRED", "").strip().lower()
    if explicit in ("0", "false", "no"):
        return False
    return True


def _has_configured_credentials() -> bool:
    return bool(
        os.getenv("DCR_API_BEARER_TOKEN", "").strip()
        or os.getenv("DCR_RBAC_SIGNING_SECRET", "").strip()
    )


def verify_signed_rbac_token(token: str) -> AuthenticatedActor | None:
    """Verify `dcr.<role>.<actor>.<exp>.<sig>` signed with DCR_RBAC_SIGNING_SECRET."""
    secret = os.getenv("DCR_RBAC_SIGNING_SECRET", "").strip()
    if not secret or not token.startswith("dcr."):
        return None
    parts = token.split(".")
    if len(parts) != 5:
        return None
    _prefix, role, actor_id, exp_str, provided_sig = parts
    if role not in ROLE_RANK:
        return None
    try:
        exp_ts = int(exp_str)
    except ValueError:
        return None
    if exp_ts < int(time.time()):
        raise HTTPException(status_code=401, detail="RBAC bearer token has expired.")

    payload = f"dcr.{role}.{actor_id}.{exp_str}".encode("utf-8")
    expected_sig = hmac.new(secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected_sig, provided_sig):
        return None
    return AuthenticatedActor(actor_id=actor_id, role=role, auth_mode="hmac-rbac")


def require_role(min_role: str):
    """FastAPI dependency factory enforcing minimum RBAC role."""
    required_rank = ROLE_RANK.get(min_role, 2)

    async def _dependency(
        authorization: str | None = Header(default=None),
    ) -> AuthenticatedActor:
        auth_required = _is_auth_required()
        raw_header = (authorization or "").strip()

        if auth_required and not _has_configured_credentials():
            raise HTTPException(
                status_code=503,
                detail="Authentication is required (fail-closed), but neither DCR_API_BEARER_TOKEN nor DCR_RBAC_SIGNING_SECRET is configured.",
            )

        if not raw_header:
            if not auth_required:
                return AuthenticatedActor(
                    actor_id="local-dev-reviewer",
                    role="supervisor",
                    auth_mode="local-dev-open",
                )
            raise HTTPException(
                status_code=401,
                detail="Missing Authorization: Bearer <token> header.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        if not raw_header.lower().startswith("bearer "):
            raise HTTPException(
                status_code=401,
                detail="Invalid Authorization scheme. Expected Bearer token.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        token = raw_header[7:].strip()
        actor: AuthenticatedActor | None = None

        # 1. Check static admin/service bearer token in constant time
        static_token = os.getenv("DCR_API_BEARER_TOKEN", "").strip()
        if static_token and hmac.compare_digest(token, static_token):
            actor = AuthenticatedActor(
                actor_id="api-service-supervisor",
                role="admin",
                auth_mode="bearer-static",
            )
        else:
            # 2. Check signed HMAC-SHA256 role token
            actor = verify_signed_rbac_token(token)

        if actor is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid or unrecognized bearer credentials.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        if ROLE_RANK.get(actor.role, 0) < required_rank:
            raise HTTPException(
                status_code=403,
                detail=f"Insufficient RBAC privileges: role '{actor.role}' requires '{min_role}' or higher.",
            )

        return actor

    return _dependency
