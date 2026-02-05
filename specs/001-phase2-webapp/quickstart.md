# Quickstart: Todo Full-Stack Web Application (Phase II)

**Feature Branch**: `001-phase2-webapp`
**Date**: 2026-02-05

## Prerequisites

- Node.js 20+ (for Next.js frontend)
- Python 3.11+ (for FastAPI backend)
- uv or pip (Python package manager)
- Neon PostgreSQL account (free tier available)
- Better Auth account configured

---

## Environment Setup

### 1. Clone and Navigate

```bash
cd Todo_App
git checkout 001-phase2-webapp
```

### 2. Create Environment Files

**Backend** (`backend/.env`):

```env
# Database
DATABASE_URL=postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require

# Authentication
BETTER_AUTH_SECRET=your-better-auth-secret-key
BETTER_AUTH_URL=http://localhost:3000

# Server
HOST=0.0.0.0
PORT=8000
DEBUG=true
```

**Frontend** (`frontend/.env.local`):

```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Better Auth
BETTER_AUTH_SECRET=your-better-auth-secret-key
BETTER_AUTH_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
```

---

## Backend Setup

### 1. Create Virtual Environment

```bash
cd backend

# Using uv (recommended)
uv venv
source .venv/bin/activate  # Linux/Mac
# or
.venv\Scripts\activate     # Windows

# Using pip
python -m venv .venv
source .venv/bin/activate
```

### 2. Install Dependencies

```bash
# Using uv
uv pip install -r requirements.txt

# Using pip
pip install -r requirements.txt
```

### 3. Run Database Migrations

```bash
# Initialize alembic (first time only)
alembic init alembic

# Generate migration
alembic revision --autogenerate -m "initial_schema"

# Apply migrations
alembic upgrade head
```

### 4. Start Backend Server

```bash
# Development with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Or using the run script
python -m app.main
```

**Verify**: Open http://localhost:8000/docs for Swagger UI

---

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
# or
pnpm install
```

### 2. Configure Better Auth

Create `lib/auth.ts`:

```typescript
import { createAuthClient } from "better-auth/client";

export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL,
});
```

### 3. Start Development Server

```bash
npm run dev
# or
pnpm dev
```

**Verify**: Open http://localhost:3000

---

## Verify Installation

### 1. Health Check

```bash
curl http://localhost:8000/api/v1/health
```

Expected response:
```json
{"status": "healthy", "timestamp": "2026-02-05T10:00:00Z"}
```

### 2. Database Connection

```bash
# In Python shell
from app.core.database import engine
from sqlmodel import Session

with Session(engine) as session:
    result = session.exec("SELECT 1")
    print("Database connected:", result.first())
```

### 3. Authentication Flow

1. Open http://localhost:3000
2. Click "Sign Up"
3. Create account with email/password
4. Verify redirect to dashboard
5. Create a test task

---

## API Testing

### Create Task (with JWT)

```bash
# Get JWT token after login (from browser devtools or Better Auth)
TOKEN="your-jwt-token"
USER_ID="your-user-id"

curl -X POST "http://localhost:8000/api/v1/users/${USER_ID}/tasks" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test task", "description": "Created via API"}'
```

### List Tasks

```bash
curl "http://localhost:8000/api/v1/users/${USER_ID}/tasks" \
  -H "Authorization: Bearer ${TOKEN}"
```

### Toggle Complete

```bash
TASK_ID="task-uuid-here"

curl -X PATCH "http://localhost:8000/api/v1/users/${USER_ID}/tasks/${TASK_ID}/complete" \
  -H "Authorization: Bearer ${TOKEN}"
```

---

## Common Issues

### 1. Database Connection Failed

**Symptom**: `connection refused` or `SSL required`

**Solution**:
- Verify `DATABASE_URL` includes `?sslmode=require`
- Check Neon dashboard for correct connection string
- Ensure IP is allowlisted in Neon

### 2. JWT Verification Failed

**Symptom**: 401 on all requests

**Solution**:
- Verify `BETTER_AUTH_SECRET` matches between frontend and backend
- Check token expiry (24 hour default)
- Ensure token is in `Authorization: Bearer <token>` format

### 3. 403 Forbidden on Tasks

**Symptom**: 403 when accessing own tasks

**Solution**:
- Verify URL `user_id` matches JWT token's `user_id`
- Check JWT payload in jwt.io

### 4. CORS Errors

**Symptom**: Browser blocks requests

**Solution**:
- Add frontend origin to FastAPI CORS config
- Verify `allow_credentials=True` for cookie-based auth

---

## Project Structure

```
Todo_App/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── endpoints/
│   │   │       │   └── tasks.py
│   │   │       └── router.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── database.py
│   │   │   └── security.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   └── task.py
│   │   ├── schemas/
│   │   │   └── task.py
│   │   └── main.py
│   ├── alembic/
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── dashboard/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── TaskList.tsx
│   │   ├── TaskItem.tsx
│   │   └── TaskForm.tsx
│   ├── lib/
│   │   ├── api-client.ts
│   │   └── auth.ts
│   ├── package.json
│   └── .env.local
│
└── specs/
    └── 001-phase2-webapp/
```

---

## Next Steps

1. Run `/sp.tasks` to generate implementation tasks
2. Follow task order: Foundation → Security → Integration
3. Verify each endpoint with contract tests
4. Complete UI integration
5. Security testing before deployment
