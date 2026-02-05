"""
FastAPI main application entry point.

This module initializes the FastAPI application with:
- CORS middleware for frontend integration
- Exception handlers for common errors
- Database lifecycle management
- API v1 router
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.core.database import init_db, close_db
from app.api.v1.router import router as api_v1_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan context manager.

    Handles startup and shutdown events:
    - Startup: Initialize database tables (development only)
    - Shutdown: Close database connections gracefully
    """
    # Startup: Initialize database
    if settings.DEBUG:
        await init_db()
        print("Database initialized (DEBUG mode)")

    yield

    # Shutdown: Close database connections
    await close_db()
    print("Database connections closed")


# Create FastAPI application instance
app = FastAPI(
    title="Todo API",
    description="""
## Multi-User Todo Application API

A RESTful API for managing tasks with JWT authentication and user ownership verification.

### Features

* **User Authentication**: Secure JWT-based authentication
* **Task Management**: Full CRUD operations for tasks (Create, Read, Update, Delete)
* **User Isolation**: Row-level security ensures users can only access their own tasks
* **Task Completion**: Toggle task completion status independently
* **Persistent Storage**: PostgreSQL database with async SQLModel ORM

### Authentication

All task endpoints require a valid JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Error Responses

The API returns consistent error responses:

* `400` - Bad Request (validation errors)
* `401` - Unauthorized (missing or invalid token)
* `403` - Forbidden (access denied)
* `404` - Not Found (resource doesn't exist)
* `422` - Unprocessable Entity (Pydantic validation failed)
* `500` - Internal Server Error

### Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting in production.

    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
    contact={
        "name": "Todo App Support",
        "email": "support@todoapp.example.com",
    },
    license_info={
        "name": "MIT License",
        "url": "https://opensource.org/licenses/MIT",
    },
    openapi_tags=[
        {
            "name": "Root",
            "description": "Root endpoint providing API information and health check links.",
        },
        {
            "name": "Health",
            "description": "Health check endpoints for monitoring service status and database connectivity.",
        },
        {
            "name": "Tasks",
            "description": "Task management operations. All endpoints require JWT authentication and enforce user ownership.",
        },
    ],
)


# Configure CORS middleware
# Allow all origins in development for easier testing
cors_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)


# Include API v1 router
app.include_router(api_v1_router)


# Exception Handlers

@app.exception_handler(HTTPException)
async def http_exception_handler(
    request: Request,
    exc: HTTPException
) -> JSONResponse:
    """
    Handle HTTP exceptions (401 Unauthorized, 403 Forbidden, etc.).

    Returns appropriate status codes and error messages for auth failures.
    """
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "detail": exc.detail,
            "message": "Request failed"
        },
        headers=exc.headers
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
) -> JSONResponse:
    """
    Handle Pydantic validation errors (422 Unprocessable Entity).

    Returns detailed validation error messages for debugging.
    """
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.errors(),
            "message": "Request validation failed"
        }
    )


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(
    request: Request,
    exc: SQLAlchemyError
) -> JSONResponse:
    """
    Handle database errors (500 Internal Server Error).

    Logs the actual error but returns generic message to client for security.
    """
    # Log the actual error for debugging
    print(f"Database error: {exc}")

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Database operation failed",
            "message": "An error occurred while processing your request"
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(
    request: Request,
    exc: Exception
) -> JSONResponse:
    """
    Catch-all handler for unexpected errors (500 Internal Server Error).

    Logs the actual error but returns generic message to client for security.
    """
    # Log the actual error for debugging
    print(f"Unhandled error: {type(exc).__name__}: {exc}")

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Internal server error",
            "message": "An unexpected error occurred"
        }
    )


# Root endpoint
@app.get("/", tags=["Root"])
async def root():
    """
    Root endpoint providing API information.

    Returns:
        Basic API metadata and links to documentation.
    """
    return {
        "message": "Todo API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/v1/health"
    }
