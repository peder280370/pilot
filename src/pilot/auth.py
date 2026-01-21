import time
from typing import Annotated

import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from pydantic import BaseModel

from pilot.auth_config import keycloak_config


class CurrentUser(BaseModel):
    id: str
    email: str | None = None
    username: str
    name: str | None = None
    roles: list[str] = []


class JWKSCache:
    def __init__(self, ttl: int = 3600):
        self._jwks: dict | None = None
        self._fetched_at: float = 0
        self._ttl = ttl

    def get_jwks(self) -> dict:
        now = time.time()
        if self._jwks is None or (now - self._fetched_at) > self._ttl:
            self._fetch_jwks()
        return self._jwks  # type: ignore

    def _fetch_jwks(self) -> None:
        response = httpx.get(keycloak_config.get_jwks_url(), timeout=10)
        response.raise_for_status()
        self._jwks = response.json()
        self._fetched_at = time.time()


_jwks_cache = JWKSCache()

bearer_scheme = HTTPBearer()


def _get_signing_key(token: str) -> dict:
    jwks = _jwks_cache.get_jwks()
    unverified_header = jwt.get_unverified_header(token)
    kid = unverified_header.get("kid")

    for key in jwks.get("keys", []):
        if key.get("kid") == kid:
            return key

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Unable to find appropriate key",
    )


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(bearer_scheme)],
) -> CurrentUser:
    token = credentials.credentials

    try:
        signing_key = _get_signing_key(token)
        payload = jwt.decode(
            token,
            signing_key,
            algorithms=["RS256"],
            issuer=keycloak_config.get_issuer(),
            options={"verify_aud": False},
        )
    except JWTError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {e}",
        )

    realm_roles = payload.get("realm_access", {}).get("roles", [])

    name_parts = []
    if payload.get("given_name"):
        name_parts.append(payload["given_name"])
    if payload.get("family_name"):
        name_parts.append(payload["family_name"])

    return CurrentUser(
        id=payload.get("sub", ""),
        email=payload.get("email"),
        username=payload.get("preferred_username", ""),
        name=" ".join(name_parts) if name_parts else None,
        roles=realm_roles,
    )


AuthenticatedUser = Annotated[CurrentUser, Depends(get_current_user)]
