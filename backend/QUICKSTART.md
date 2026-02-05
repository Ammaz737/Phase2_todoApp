# Quick Start Guide

Get the Todo API backend running in 5 minutes.

## Prerequisites

- Python 3.11 or higher
- PostgreSQL database (Neon recommended)
- Git

## Setup Steps

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env and set these required values:
# - DATABASE_URL (your Neon PostgreSQL connection string)
# - BETTER_AUTH_SECRET (generate a secure random string)
```

### 3. Run Database Migrations

```bash
alembic upgrade head
```

### 4. Start Server

```bash
# Windows
start_dev.bat

# Linux/macOS
./start_dev.sh

# Or manually
uvicorn app.main:app --reload
```

### 5. Verify Installation

Open your browser to:
- API Docs: http://localhost:8000/docs
- Health Check: http://localhost:8000/api/v1/health

You should see:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Common Commands

```bash
# Start development server
uvicorn app.main:app --reload

# Run tests
pytest

# Check imports
python test_imports.py

# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

## Environment Variables

Required in `.env`:

```env
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
BETTER_AUTH_SECRET=your-secret-key-minimum-32-characters
BETTER_AUTH_URL=http://localhost:3000
DEBUG=True
```

## Troubleshooting

### Port already in use
```bash
# Change port in command
uvicorn app.main:app --reload --port 8001
```

### Import errors
```bash
# Reinstall dependencies
pip install -r requirements.txt
```

### Database connection failed
- Verify DATABASE_URL in .env
- Check Neon dashboard
- Ensure ?sslmode=require in connection string

## Next Steps

- Implement authentication endpoints
- Create task CRUD operations
- Connect frontend to API
- Deploy to production

## Documentation

- Full README: `README.md`
- Architecture: `ARCHITECTURE.md`
- Implementation: `IMPLEMENTATION_SUMMARY.md`

## Support

For issues, check:
1. Requirements.txt dependencies installed
2. .env file configured correctly
3. Database accessible
4. Python 3.11+ installed
