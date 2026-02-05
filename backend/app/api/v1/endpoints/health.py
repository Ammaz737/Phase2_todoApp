"""
Health check endpoint for monitoring and load balancers.

This endpoint does not require authentication and provides basic
application health status.
"""

from datetime import datetime, timezone
from fastapi import APIRouter
from pydantic import BaseModel


router = APIRouter()


class HealthResponse(BaseModel):
    """Health check response schema."""
    status: str
    timestamp: datetime


@router.get(
    "/health",
    response_model=HealthResponse,
    tags=["Health"],
    summary="Health check endpoint",
    description="Returns the current health status of the API. No authentication required."
)
async def health_check() -> HealthResponse:
    """
    Health check endpoint.

    Returns:
        HealthResponse with status "healthy" and current UTC timestamp.

    Example:
        GET /api/v1/health
        Response: {"status": "healthy", "timestamp": "2024-01-15T10:30:00Z"}
    """
    return HealthResponse(
        status="healthy",
        timestamp=datetime.now(timezone.utc)
    )
