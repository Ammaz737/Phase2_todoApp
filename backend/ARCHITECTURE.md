# Backend Architecture

## Request Flow

```
Client Request
    |
    v
CORS Middleware (Allow localhost:3000)
    |
    v
FastAPI Application (main.py)
    |
    v
V1 Router (/api/v1)
    |
    +-- Health Endpoint (/health)
    |
    +-- [Future] Tasks Endpoint (/tasks)
    |
    +-- [Future] Users Endpoint (/users)
    |
    v
Exception Handlers
    |
    +-- RequestValidationError (422)
    |
    +-- SQLAlchemyError (500)
    |
    +-- General Exception (500)
    |
    v
JSON Response to Client
```

## Application Lifecycle

```
Server Start
    |
    v
Load Environment Variables (config.py)
    |
    v
Initialize Database Engine (database.py)
    |
    v
Create FastAPI App (main.py)
    |
    v
Add CORS Middleware
    |
    v
Include V1 Router
    |
    v
Register Exception Handlers
    |
    v
Server Ready (Listening on Port 8000)
    |
    v
[On Shutdown] Close Database Connections
```

## Module Dependencies

```
main.py
  |
  +-- core/config.py (Settings)
  |
  +-- core/database.py (init_db, close_db)
  |
  +-- api/v1/router.py (V1 Router)
        |
        +-- api/v1/endpoints/health.py (Health Router)
        |
        +-- [Future] api/v1/endpoints/tasks.py
        |
        +-- [Future] api/v1/endpoints/users.py

database.py
  |
  +-- core/config.py (Settings)
  |
  +-- models/* (SQLModel tables)

models/task.py
  |
  +-- models/user.py (Relationship)
```

## Database Connection Flow

```
Request Handler
    |
    v
get_db() Dependency
    |
    v
AsyncSessionLocal() Creates Session
    |
    v
Execute Database Operations
    |
    v
Commit/Rollback Transaction
    |
    v
Close Session
    |
    v
Return Response
```

## Error Handling Flow

```
Exception Raised
    |
    v
Check Exception Type
    |
    +-- RequestValidationError?
    |     |
    |     +-- Log Details
    |     |
    |     +-- Return 422 with Validation Errors
    |
    +-- SQLAlchemyError?
    |     |
    |     +-- Log Database Error
    |     |
    |     +-- Return 500 "Database operation failed"
    |
    +-- Other Exception?
          |
          +-- Log Error Details
          |
          +-- Return 500 "Internal server error"
```

## File Organization

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                  # Entry point, CORS, exception handlers
│   │
│   ├── core/                    # Core configuration
│   │   ├── __init__.py
│   │   ├── config.py            # Environment settings
│   │   └── database.py          # Database connection
│   │
│   ├── api/                     # API routes
│   │   ├── __init__.py
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── router.py        # V1 router aggregation
│   │       └── endpoints/
│   │           ├── __init__.py
│   │           └── health.py    # Health check
│   │
│   ├── models/                  # Database models
│   │   ├── __init__.py
│   │   ├── task.py              # Task model
│   │   └── user.py              # User model
│   │
│   └── schemas/                 # Pydantic schemas
│       ├── __init__.py
│       └── task.py              # Task request/response
│
├── alembic/                     # Database migrations
├── requirements.txt
├── .env                         # Environment variables (gitignored)
├── .env.example
└── README.md
```

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | FastAPI | High-performance async web framework |
| Server | Uvicorn | ASGI server with auto-reload |
| Database | Neon PostgreSQL | Serverless PostgreSQL database |
| ORM | SQLModel | SQLAlchemy + Pydantic integration |
| Driver | asyncpg | Async PostgreSQL driver |
| Validation | Pydantic | Request/response validation |
| Migrations | Alembic | Database schema migrations |
| Auth | JWT | Token-based authentication |

## Security Layers

1. **CORS Protection**: Only allowed origins can access API
2. **Input Validation**: Pydantic models validate all requests
3. **Error Sanitization**: Generic error messages to clients
4. **SSL Enforcement**: Database connections require SSL
5. **Environment Isolation**: Secrets in .env (not committed)
6. **Exception Logging**: Server-side only, never to clients

## Performance Optimizations

1. **Async Operations**: Non-blocking database queries
2. **Connection Pooling**: Managed by Neon (NullPool)
3. **JIT Disabled**: Optimized for Neon serverless
4. **Lazy Loading**: Sessions created on-demand
5. **Auto-reload**: Development only (disabled in production)

## API Design Principles

1. **RESTful**: Standard HTTP methods (GET, POST, PUT, DELETE)
2. **Versioned**: /api/v1 prefix for backward compatibility
3. **Typed**: Pydantic models for all inputs/outputs
4. **Documented**: Auto-generated OpenAPI/Swagger docs
5. **Secure**: JWT authentication on protected routes
6. **Consistent**: Standard error response format

## Next Steps

- Add JWT authentication middleware
- Implement task CRUD endpoints
- Add user management endpoints
- Enable rate limiting
- Add request logging middleware
- Implement caching for read-heavy operations
