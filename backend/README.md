# Todo API Backend

FastAPI-based RESTful API for the multi-user Todo application.

## Tech Stack

- **Framework**: FastAPI 0.109+
- **Database**: Neon Serverless PostgreSQL
- **ORM**: SQLModel (SQLAlchemy + Pydantic)
- **Authentication**: JWT via Better Auth
- **Server**: Uvicorn (ASGI)
- **Migrations**: Alembic

## Project Structure

```
backend/
├── app/
│   ├── api/                    # API routes
│   │   └── v1/                 # Version 1 endpoints
│   │       ├── endpoints/      # Individual endpoint handlers
│   │       │   └── health.py   # Health check endpoint
│   │       └── router.py       # V1 router aggregation
│   ├── core/                   # Core configuration
│   │   ├── config.py           # Environment settings
│   │   └── database.py         # Database connection
│   ├── models/                 # SQLModel database models
│   │   ├── task.py             # Task model
│   │   └── user.py             # User model
│   ├── schemas/                # Pydantic request/response schemas
│   │   └── task.py             # Task schemas
│   └── main.py                 # FastAPI application entry
├── alembic/                    # Database migrations
├── requirements.txt            # Python dependencies
├── .env.example                # Environment variables template
└── README.md                   # This file
```

## Setup Instructions

### 1. Create Virtual Environment

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your actual values
# IMPORTANT: Set your Neon database URL and secret key
```

Required environment variables:
- `DATABASE_URL`: Neon PostgreSQL connection string
- `BETTER_AUTH_SECRET`: Secret key for JWT (min 32 characters)
- `BETTER_AUTH_URL`: Frontend URL (default: http://localhost:3000)
- `DEBUG`: Enable debug mode (True for development)

### 4. Run Database Migrations

```bash
# Run Alembic migrations to create tables
alembic upgrade head
```

### 5. Start Development Server

```bash
# Run with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- **API Base**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/api/v1/health

## API Endpoints

### Public Endpoints (No Authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Root endpoint with API info |
| GET | `/api/v1/health` | Health check endpoint |

### Protected Endpoints (Require JWT)

Coming soon:
- Task CRUD operations
- User management

## Testing

```bash
# Run import verification
python test_imports.py

# Run unit tests (when implemented)
pytest

# Run with coverage
pytest --cov=app --cov-report=html
```

## Development

### Adding New Endpoints

1. Create endpoint file in `app/api/v1/endpoints/`
2. Define router and handlers
3. Add router to `app/api/v1/router.py`

Example:

```python
# app/api/v1/endpoints/tasks.py
from fastapi import APIRouter

router = APIRouter()

@router.get("/tasks")
async def list_tasks():
    return {"tasks": []}
```

```python
# app/api/v1/router.py
from app.api.v1.endpoints import tasks

router.include_router(tasks.router, prefix="/tasks", tags=["Tasks"])
```

### Database Migrations

```bash
# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1
```

## Security Notes

- Never commit `.env` file (already in `.gitignore`)
- Use strong secrets (minimum 32 characters)
- Always use HTTPS in production
- Enable SSL for database connections
- Validate all inputs with Pydantic models
- Implement rate limiting for production

## Performance Optimization

- Connection pooling configured for Neon Serverless
- Async database operations with asyncpg
- Query optimization with proper indexes
- Response compression via middleware

## Troubleshooting

### Common Issues

**Import errors:**
```bash
# Ensure virtual environment is activated
# Reinstall dependencies
pip install -r requirements.txt
```

**Database connection errors:**
```bash
# Verify DATABASE_URL in .env
# Check Neon dashboard for connection status
# Ensure SSL is enabled (?sslmode=require)
```

**Port already in use:**
```bash
# Use different port
uvicorn app.main:app --reload --port 8001
```

## Contributing

1. Create feature branch from `main`
2. Write tests for new features
3. Ensure all tests pass
4. Submit pull request

## License

This project is part of the Todo Full-Stack Web Application.
