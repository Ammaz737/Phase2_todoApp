"""
User Pydantic schemas for request/response validation.

This module defines the data transfer objects (DTOs) for user authentication
and profile management endpoints.
"""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserCreate(BaseModel):
    """
    Schema for user registration (signup).

    Attributes:
        email: Valid email address (required)
        password: Plain text password (min 8 characters, required)
        name: Optional display name
    """

    email: EmailStr = Field(
        ...,
        description="User's email address",
        examples=["user@example.com"]
    )
    password: str = Field(
        ...,
        min_length=8,
        max_length=100,
        description="Password (8-100 characters)",
        examples=["SecurePassword123!"]
    )
    name: Optional[str] = Field(
        default=None,
        max_length=100,
        description="Optional display name",
        examples=["John Doe"]
    )


class UserLogin(BaseModel):
    """
    Schema for user authentication (login).

    Attributes:
        email: User's registered email address
        password: User's password
    """

    email: EmailStr = Field(
        ...,
        description="User's email address",
        examples=["user@example.com"]
    )
    password: str = Field(
        ...,
        description="User's password",
        examples=["SecurePassword123!"]
    )


class UserResponse(BaseModel):
    """
    Schema for user profile data in responses.

    Excludes sensitive data like password_hash.

    Attributes:
        id: User's unique identifier
        email: User's email address
        name: User's display name (if set)
        created_at: Account creation timestamp
    """

    model_config = ConfigDict(from_attributes=True)

    id: UUID = Field(
        ...,
        description="User's unique identifier",
        examples=["550e8400-e29b-41d4-a716-446655440000"]
    )
    email: str = Field(
        ...,
        description="User's email address",
        examples=["user@example.com"]
    )
    name: Optional[str] = Field(
        default=None,
        description="User's display name",
        examples=["John Doe"]
    )
    created_at: datetime = Field(
        ...,
        description="Account creation timestamp (UTC)",
        examples=["2026-02-06T10:30:00Z"]
    )


class TokenResponse(BaseModel):
    """
    Schema for authentication token response.

    Returned after successful signup or login.

    Attributes:
        access_token: JWT token for API authentication
        token_type: Always "bearer"
        user: User profile data
    """

    access_token: str = Field(
        ...,
        description="JWT access token",
        examples=["eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."]
    )
    token_type: str = Field(
        default="bearer",
        description="Token type (always 'bearer')",
        examples=["bearer"]
    )
    user: UserResponse = Field(
        ...,
        description="Authenticated user's profile data"
    )


# Export public schemas
__all__ = [
    "UserCreate",
    "UserLogin",
    "UserResponse",
    "TokenResponse"
]
