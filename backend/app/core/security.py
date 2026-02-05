"""
JWT token verification and authentication dependencies.

This module provides FastAPI dependencies for:
- JWT token verification and decoding
- User authentication from Bearer tokens
- Ownership verification for user-specific resources
- Password hashing and verification
- JWT token creation for authentication
"""

from typing import Annotated
from uuid import UUID
from datetime import datetime, timedelta
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from passlib.context import CryptContext

from app.core.config import settings


# Password hashing context using bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# HTTP Bearer token extractor
security = HTTPBearer()


def hash_password(password: str) -> str:
    """
    Hash a plain text password using bcrypt.

    Args:
        password: Plain text password to hash

    Returns:
        Bcrypt hashed password string

    Example:
        ```python
        hashed = hash_password("user_password123")
        # Returns: $2b$12$...
        ```
    """
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    """
    Verify a plain text password against a bcrypt hash.

    Args:
        plain: Plain text password to verify
        hashed: Bcrypt hashed password to compare against

    Returns:
        True if password matches, False otherwise

    Example:
        ```python
        is_valid = verify_password("user_password123", stored_hash)
        ```
    """
    return pwd_context.verify(plain, hashed)


def create_access_token(user_id: str, email: str) -> str:
    """
    Create a JWT access token for authenticated user.

    Generates a JWT token with user_id (sub), email, issued at time (iat),
    and expiration time (exp). Token is valid for 24 hours.

    Args:
        user_id: User's unique identifier (UUID as string)
        email: User's email address

    Returns:
        Encoded JWT token string

    Raises:
        HTTPException: 500 if token creation fails

    Example:
        ```python
        token = create_access_token(str(user.id), user.email)
        # Returns: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
        ```
    """
    try:
        payload = {
            "sub": user_id,
            "email": email,
            "iat": datetime.utcnow(),
            "exp": datetime.utcnow() + timedelta(hours=24)
        }
        return jwt.encode(payload, settings.BETTER_AUTH_SECRET, algorithm="HS256")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create access token"
        )


def verify_token(token: str) -> dict:
    """
    Verify JWT token signature and decode payload.

    Args:
        token: JWT token string to verify

    Returns:
        Decoded token payload containing user_id, email, etc.

    Raises:
        HTTPException: 401 if token is invalid or expired
    """
    try:
        # Decode and verify JWT token using BETTER_AUTH_SECRET
        payload = jwt.decode(
            token,
            settings.BETTER_AUTH_SECRET,
            algorithms=["HS256"]
        )

        # Validate required claims exist
        if not payload.get("sub"):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: missing user identifier"
            )

        return payload

    except JWTError as e:
        # Token signature invalid, expired, or malformed
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Bearer"}
        )
    except Exception as e:
        # Unexpected error during token verification
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token verification failed",
            headers={"WWW-Authenticate": "Bearer"}
        )


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)]
) -> dict:
    """
    FastAPI dependency to extract and verify JWT token from Authorization header.

    Extracts Bearer token from request headers, verifies signature, and returns
    decoded user information.

    Args:
        credentials: HTTP Bearer token from Authorization header

    Returns:
        Decoded token payload containing user information

    Raises:
        HTTPException: 401 if token is missing, invalid, or expired

    Example:
        ```python
        @app.get("/protected")
        async def protected_route(current_user: dict = Depends(get_current_user)):
            user_id = current_user["sub"]
            return {"message": f"Hello, user {user_id}"}
        ```
    """
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Verify token and return decoded payload
    return verify_token(credentials.credentials)


async def verify_ownership(
    user_id: UUID,
    current_user: Annotated[dict, Depends(get_current_user)]
) -> dict:
    """
    FastAPI dependency to verify user owns the requested resource.

    Compares the authenticated user's ID (from JWT token) with the user_id
    path parameter to ensure users can only access their own data.

    Args:
        user_id: User ID from URL path parameter
        current_user: Decoded JWT token payload from get_current_user dependency

    Returns:
        Current user payload if ownership verified

    Raises:
        HTTPException: 403 if user_id doesn't match authenticated user

    Example:
        ```python
        @app.get("/users/{user_id}/todos")
        async def get_user_todos(
            user_id: UUID,
            user: dict = Depends(verify_ownership)
        ):
            # user_id guaranteed to match authenticated user
            return {"todos": [...]}
        ```
    """
    # Extract user_id from token (stored in 'sub' claim)
    token_user_id = current_user.get("sub")

    if not token_user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token: missing user identifier"
        )

    # Convert token user_id to UUID for comparison
    try:
        token_user_uuid = UUID(token_user_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token: malformed user identifier"
        )

    # Verify ownership: token user_id must match path parameter user_id
    if token_user_uuid != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to this resource"
        )

    return current_user


# Export public API
__all__ = [
    "verify_token",
    "get_current_user",
    "verify_ownership",
    "hash_password",
    "verify_password",
    "create_access_token"
]
