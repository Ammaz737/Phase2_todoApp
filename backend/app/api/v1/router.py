"""
API v1 router aggregating all v1 endpoints.

This module combines all version 1 endpoints into a single router
that can be included in the main FastAPI application.
"""

from fastapi import APIRouter
from app.api.v1.endpoints import health, tasks, auth


# Create v1 router with prefix
router = APIRouter(prefix="/api/v1")

# Include all v1 endpoint routers
router.include_router(
    health.router,
    tags=["Health"]
)

router.include_router(
    auth.router,
    tags=["Authentication"]
)

router.include_router(
    tasks.router,
    tags=["Tasks"]
)

# Future endpoint routers will be added here:
# router.include_router(users.router, prefix="/users", tags=["Users"])
