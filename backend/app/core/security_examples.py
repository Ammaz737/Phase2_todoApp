"""
Example usage of JWT authentication dependencies.

This file demonstrates how to use the security dependencies in API endpoints.
It is for reference only and not part of the application runtime.
"""

from uuid import UUID
from fastapi import APIRouter, Depends
from app.core.security import get_current_user, verify_ownership


router = APIRouter()


# EXAMPLE 1: Simple authentication
# Requires valid JWT token, no ownership check
@router.get("/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    """
    Get current user's profile.

    Headers required:
        Authorization: Bearer <jwt_token>

    Returns:
        User profile information from JWT token

    Raises:
        401: If token is missing, invalid, or expired
    """
    user_id = current_user.get("sub")
    email = current_user.get("email")

    return {
        "user_id": user_id,
        "email": email,
        "message": "Authenticated successfully"
    }


# EXAMPLE 2: Authentication + Ownership verification
# Requires valid token AND user_id in path must match authenticated user
@router.get("/users/{user_id}/todos")
async def get_user_todos(
    user_id: UUID,
    current_user: dict = Depends(verify_ownership)
):
    """
    Get todos for a specific user.

    Only the authenticated user can access their own todos.

    Path parameters:
        user_id: UUID of the user

    Headers required:
        Authorization: Bearer <jwt_token>

    Returns:
        List of todos for the authenticated user

    Raises:
        401: If token is missing, invalid, or expired
        403: If user_id in path doesn't match authenticated user
    """
    # At this point, we're guaranteed:
    # 1. Token is valid
    # 2. user_id matches the authenticated user
    # 3. current_user contains decoded token payload

    return {
        "user_id": str(user_id),
        "todos": [
            {"id": 1, "title": "Example todo", "completed": False}
        ]
    }


# EXAMPLE 3: Manual ownership check within endpoint
# Useful when you need custom logic beyond simple ID matching
@router.post("/users/{user_id}/todos")
async def create_todo(
    user_id: UUID,
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new todo for a user.

    Demonstrates manual ownership verification within the endpoint.

    Path parameters:
        user_id: UUID of the user

    Headers required:
        Authorization: Bearer <jwt_token>

    Returns:
        Created todo

    Raises:
        401: If token is missing, invalid, or expired
        403: If user_id in path doesn't match authenticated user
    """
    from fastapi import HTTPException, status

    # Manual ownership check
    token_user_id = current_user.get("sub")
    if str(user_id) != token_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot create todos for another user"
        )

    # Proceed with todo creation
    return {
        "user_id": str(user_id),
        "title": "New todo",
        "created": True
    }


# EXAMPLE 4: Optional authentication
# Endpoint works with or without authentication
@router.get("/public/stats")
async def get_public_stats(current_user: dict = Depends(get_current_user) if False else None):
    """
    Get public statistics.

    This endpoint is accessible without authentication but can return
    personalized data if user is authenticated.

    For truly optional auth, you would use a custom dependency.
    This is just a conceptual example.
    """
    if current_user:
        user_id = current_user.get("sub")
        return {
            "stats": "personalized",
            "user_id": user_id
        }
    else:
        return {
            "stats": "public",
            "message": "Login for personalized statistics"
        }


# ERROR RESPONSE EXAMPLES

"""
401 Unauthorized (Missing token):
{
    "detail": "Authentication required"
}

401 Unauthorized (Invalid token):
{
    "detail": "Invalid token"
}

401 Unauthorized (Expired token):
{
    "detail": "Invalid token"
}

403 Forbidden (Wrong user_id):
{
    "detail": "Access denied to this resource"
}
"""
