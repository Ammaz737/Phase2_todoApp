"""
Authentication endpoints for user signup, login, and profile retrieval.

This module provides RESTful API endpoints for user authentication using
JWT tokens. Passwords are hashed with bcrypt before storage.
"""

from typing import Annotated
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user
)
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, UserResponse, TokenResponse


# Create router for authentication endpoints
router = APIRouter(prefix="/auth")


@router.post(
    "/signup",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
    description="Create a new user account with email and password. Returns JWT token.",
    responses={
        201: {"description": "User created successfully"},
        400: {"description": "Email already registered"},
        422: {"description": "Validation error"}
    }
)
async def signup(
    user_data: UserCreate,
    db: Annotated[AsyncSession, Depends(get_db)]
) -> TokenResponse:
    """
    Register a new user account.

    Creates a new user with hashed password and returns a JWT access token
    for immediate authentication.

    **Request Body:**
    - email: Valid email address (required)
    - password: Password with minimum 8 characters (required)
    - name: Optional display name

    **Response:**
    - access_token: JWT token for API authentication
    - token_type: Always "bearer"
    - user: User profile data (id, email, name, created_at)

    **Error Cases:**
    - 400: Email already registered
    - 422: Invalid email format or password too short
    """
    # Check if email already exists
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )
    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Hash password before storage
    password_hash = hash_password(user_data.password)

    # Create new user
    new_user = User(
        email=user_data.email,
        name=user_data.name,
        password_hash=password_hash
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    # Generate JWT token
    access_token = create_access_token(
        user_id=str(new_user.id),
        email=new_user.email
    )

    # Build response
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(new_user)
    )


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Authenticate user",
    description="Login with email and password. Returns JWT token on success.",
    responses={
        200: {"description": "Login successful"},
        401: {"description": "Invalid credentials"},
        422: {"description": "Validation error"}
    }
)
async def login(
    credentials: UserLogin,
    db: Annotated[AsyncSession, Depends(get_db)]
) -> TokenResponse:
    """
    Authenticate user with email and password.

    Verifies user credentials and returns a JWT access token for authenticated
    API requests.

    **Request Body:**
    - email: Registered email address
    - password: User's password

    **Response:**
    - access_token: JWT token for API authentication
    - token_type: Always "bearer"
    - user: User profile data

    **Error Cases:**
    - 401: Email not found or incorrect password
    - 422: Invalid email format
    """
    # Find user by email
    result = await db.execute(
        select(User).where(User.email == credentials.email)
    )
    user = result.scalar_one_or_none()

    # Verify user exists and password is correct
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Generate JWT token
    access_token = create_access_token(
        user_id=str(user.id),
        email=user.email
    )

    # Build response
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get current user profile",
    description="Retrieve authenticated user's profile data from JWT token.",
    responses={
        200: {"description": "User profile retrieved successfully"},
        401: {"description": "Invalid or missing token"},
        404: {"description": "User not found"}
    }
)
async def get_me(
    current_user: Annotated[dict, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
) -> UserResponse:
    """
    Get current authenticated user's profile.

    Extracts user_id from JWT token and retrieves full user profile from database.

    **Headers:**
    - Authorization: Bearer {access_token}

    **Response:**
    - User profile data (id, email, name, created_at)

    **Error Cases:**
    - 401: Missing, invalid, or expired token
    - 404: User ID from token not found in database (user deleted)
    """
    # Extract user_id from token payload
    user_id_str = current_user.get("sub")

    if not user_id_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token: missing user identifier"
        )

    # Parse UUID
    try:
        user_id = UUID(user_id_str)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token: malformed user identifier"
        )

    # Fetch user from database
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return UserResponse.model_validate(user)


# Export router
__all__ = ["router"]
