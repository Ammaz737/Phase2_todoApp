# FastAPI Backend Agent Memory

## Project Context
- Todo Full-Stack Web Application (Phase II)
- Backend: FastAPI + SQLModel + Neon PostgreSQL
- Frontend: Next.js (separate codebase)
- Authentication: Better Auth with JWT

## Completed Work

### Authentication System Implementation (2026-02-06)

Implemented complete JWT-based authentication with password hashing for user signup, login, and profile retrieval.

**Files Created:**
- `app/schemas/user.py`: UserCreate, UserLogin, UserResponse, TokenResponse schemas
- `app/api/v1/endpoints/auth.py`: Three auth endpoints (signup, login, me)
- `AUTH_IMPLEMENTATION.md`: Comprehensive implementation documentation
- `test_auth.sh` / `test_auth.bat`: Testing scripts

**Files Modified:**
- `app/models/user.py`: Added password_hash field (max 255 chars)
- `app/core/security.py`: Added hash_password, verify_password, create_access_token functions
- `app/api/v1/router.py`: Integrated auth router
- `requirements.txt`: Added passlib[bcrypt]>=1.7.4

**Key Endpoints:**
1. POST /api/v1/auth/signup - Register new user (201)
2. POST /api/v1/auth/login - Authenticate user (200)
3. GET /api/v1/auth/me - Get current user profile (200, requires auth)

**Security Implementation:**
- Passwords hashed with bcrypt (passlib)
- Minimum password length: 8 characters
- JWT tokens valid for 24 hours
- Token payload: sub (user_id), email, iat, exp
- Signed with BETTER_AUTH_SECRET using HS256
- Email uniqueness enforced at database level
- Generic error messages to prevent information leakage

**Authentication Flow:**
1. Signup: Check email uniqueness → Hash password → Create user → Generate JWT → Return token + user
2. Login: Find user by email → Verify password hash → Generate JWT → Return token + user
3. Get Me: Verify JWT token → Extract user_id → Fetch user from DB → Return profile

**Error Handling:**
- 400: Email already registered (signup)
- 401: Invalid credentials (login), Invalid/expired token (me)
- 404: User not found (me)
- 422: Validation errors (Pydantic)

**Database Migration:**
- User model now includes password_hash field
- Requires Alembic migration: `alembic revision --autogenerate -m "Add password_hash"`
- Or drop/recreate database for development

See `backend/AUTH_IMPLEMENTATION.md` for complete documentation.

### Tasks T033-T036: Task CRUD Endpoints (2026-02-05)

Implemented complete Task CRUD API with JWT authentication and user ownership verification.

**Files Created:**
- `app/api/v1/endpoints/tasks.py`: All 6 task endpoints (POST, GET, PUT, DELETE, PATCH)

**Files Modified:**
- `app/api/v1/router.py`: Added tasks router integration

**Key Endpoints:**
1. POST /users/{user_id}/tasks - Create task (201)
2. GET /users/{user_id}/tasks - List tasks (200)
3. GET /users/{user_id}/tasks/{task_id} - Get task (200)
4. PUT /users/{user_id}/tasks/{task_id} - Update task (200)
5. DELETE /users/{user_id}/tasks/{task_id} - Delete task (204)
6. PATCH /users/{user_id}/tasks/{task_id}/complete - Toggle completion (200)

**Security Implementation:**
- All endpoints use `verify_ownership` dependency for JWT verification
- Path `user_id` compared with token `user_id` (403 if mismatch)
- Database queries filtered by `Task.user_id == user_id`
- Returns 404 (not 403) if task doesn't exist for user

**Database Patterns:**
- Async operations: `await db.execute()`, `await db.commit()`, `await db.refresh()`
- Queries use `select(Task).where(...)` with SQLModel
- List endpoint sorted by `created_at DESC`
- Timestamps auto-managed with `datetime.now(timezone.utc)`
- Partial updates use `model_dump(exclude_unset=True)`

**Error Handling:**
- 401: Invalid/missing token
- 403: User doesn't own resource
- 404: Task not found for user
- 422: Pydantic validation failure

See `backend/IMPLEMENTATION_T033-T036.md` for full details.

### Tasks T016-T018: FastAPI App Foundation (2024-02-05)

Created complete FastAPI application structure with:

1. **Main Application** (`app/main.py`)
   - FastAPI instance with title "Todo API"
   - CORS middleware allowing localhost:3000
   - Lifespan events for database init/cleanup
   - Exception handlers for validation, database, and general errors
   - Root endpoint with API metadata

2. **Health Check Endpoint** (`app/api/v1/endpoints/health.py`)
   - GET /api/v1/health (no auth required)
   - Returns status and UTC timestamp
   - Pydantic response model

3. **V1 Router** (`app/api/v1/router.py`)
   - APIRouter with /api/v1 prefix
   - Includes health endpoint
   - Ready for task/user endpoints

4. **Documentation**
   - README.md: Comprehensive setup guide
   - QUICKSTART.md: 5-minute setup
   - ARCHITECTURE.md: System design diagrams
   - IMPLEMENTATION_SUMMARY.md: Task completion details

5. **Development Tools**
   - test_imports.py: Import verification
   - start_dev.sh/bat: Server startup scripts
   - .env.example: Environment template

## File Locations

```
backend/app/
├── main.py                          # FastAPI app entry point
├── api/
│   └── v1/
│       ├── router.py                # V1 router (health, auth, tasks)
│       └── endpoints/
│           ├── health.py            # Health check endpoint
│           ├── auth.py              # Authentication endpoints (NEW)
│           └── tasks.py             # Task CRUD endpoints
├── core/
│   ├── config.py                    # Settings
│   ├── database.py                  # DB connection (AsyncSession)
│   └── security.py                  # JWT + password hashing
├── models/
│   ├── task.py                      # Task model
│   └── user.py                      # User model (with password_hash)
└── schemas/
    ├── task.py                      # Task schemas
    └── user.py                      # User schemas (NEW)
```

## Architecture Patterns

### Request Flow
Client → CORS → FastAPI App → V1 Router → Endpoint Handler → DB → Response

### Exception Handling
- RequestValidationError (422): Pydantic validation failures
- SQLAlchemyError (500): Database operation errors
- Exception (500): Catch-all for unexpected errors
- All exceptions logged server-side, generic messages to clients

### Database Connection
- Async SQLAlchemy with asyncpg driver
- NullPool (Neon handles pooling)
- get_db() dependency yields session
- Auto-cleanup in finally block

### Password Security
- Bcrypt hashing via passlib
- CryptContext with bcrypt scheme
- hash_password() for storage
- verify_password() for login verification
- Password hash never exposed in API responses

### JWT Token Security
- Created with create_access_token(user_id, email)
- Payload: sub (user_id), email, iat, exp
- 24-hour validity
- Verified with verify_token() using BETTER_AUTH_SECRET
- HS256 algorithm

## Configuration

### Environment Variables (Required)
- DATABASE_URL: Neon PostgreSQL connection string with SSL
- BETTER_AUTH_SECRET: JWT signing key (min 32 chars)
- BETTER_AUTH_URL: Frontend URL (default: http://localhost:3000)
- DEBUG: Enable debug mode and SQL logging

### CORS Settings
- Configured in app/core/config.py
- Currently allows: http://localhost:3000
- Credentials enabled for JWT auth

## API Endpoints

### Public (No Auth)
- GET / → API metadata
- GET /docs → Swagger UI
- GET /redoc → ReDoc documentation
- GET /api/v1/health → Health check
- POST /api/v1/auth/signup → Register new user
- POST /api/v1/auth/login → Authenticate user

### Protected (Requires JWT)
- GET /api/v1/auth/me → Get current user
- POST /api/v1/users/{user_id}/tasks → Create task
- GET /api/v1/users/{user_id}/tasks → List tasks
- GET /api/v1/users/{user_id}/tasks/{task_id} → Get task
- PUT /api/v1/users/{user_id}/tasks/{task_id} → Update task
- DELETE /api/v1/users/{user_id}/tasks/{task_id} → Delete task
- PATCH /api/v1/users/{user_id}/tasks/{task_id}/complete → Toggle completion

## Testing

### Import Verification
```bash
python test_imports.py
```
Tests all module imports and app creation.

### Start Server
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Test Auth Endpoints
```bash
# Linux/Mac
./test_auth.sh

# Windows
test_auth.bat
```

### Test Health Endpoint
```bash
curl http://localhost:8000/api/v1/health
```

## Security Notes

1. **Error Sanitization**: Never expose internal errors to clients
2. **CORS Restrictions**: Only allowed origins can access API
3. **SSL Enforcement**: Database requires sslmode=require
4. **Secret Management**: All sensitive data in .env (gitignored)
5. **Input Validation**: Pydantic models validate all requests
6. **Password Storage**: Bcrypt hashed, never plain text
7. **JWT Verification**: Every protected endpoint verifies token
8. **User Isolation**: All queries filtered by authenticated user_id

## Performance Optimizations

1. **Async Operations**: Non-blocking database queries
2. **Connection Pooling**: NullPool for Neon serverless
3. **JIT Disabled**: Optimized for Neon
4. **Lazy Sessions**: Created on-demand via dependency
5. **Password Hashing**: Bcrypt intentionally slow (security)

## Common Issues & Solutions

### Port 8000 in use
```bash
uvicorn app.main:app --reload --port 8001
```

### Import errors
- Ensure virtual environment activated
- Reinstall: `pip install -r requirements.txt`

### Database connection failed
- Verify DATABASE_URL in .env
- Check Neon dashboard
- Ensure SSL mode enabled

### Password hashing slow (100-200ms)
- This is normal and intentional (bcrypt security feature)
- Protects against brute force attacks
- Do not optimize or reduce work factor

### Token "Invalid or expired"
- Token has 24-hour expiration
- User must login again to get new token
- Check BETTER_AUTH_SECRET matches between environments

### Email already registered error
- Email uniqueness enforced at database level
- Check if user already exists before signup
- Use login endpoint for existing users

## Next Steps (Planned)

1. **Database Migration**: Add password_hash column with Alembic
2. **Frontend Integration**: Connect Next.js to auth endpoints
3. **Token Refresh**: Implement refresh token mechanism
4. **Rate Limiting**: Add rate limits on auth endpoints
5. **Email Verification**: Add email verification flow
6. **Password Reset**: Implement forgot password feature

## Lessons Learned

1. **Lifespan Context Manager**: Use `@asynccontextmanager` for startup/shutdown (replaces deprecated on_event)
2. **Exception Handler Order**: Most specific first, general last
3. **CORS Configuration**: Must allow credentials for JWT auth
4. **Error Logging**: Log details server-side, return generic messages to clients
5. **Module Structure**: Use `__init__.py` files for clean imports

## Dependencies

```
fastapi>=0.109.0
uvicorn[standard]>=0.27.0
sqlmodel>=0.0.14
asyncpg>=0.29.0
python-jose[cryptography]>=3.3.0
passlib[bcrypt]>=1.7.4
pydantic-settings>=2.1.0
alembic>=1.13.0
```

## API Design Standards

1. **RESTful**: Standard HTTP methods
2. **Versioned**: /api/v1 prefix
3. **Typed**: Pydantic models for all I/O
4. **Documented**: Auto-generated OpenAPI docs
5. **Secure**: JWT on protected routes
6. **Consistent**: Standard error format

## Code Quality Checklist

- [x] Type hints on all functions
- [x] Docstrings for all modules and functions
- [x] Proper exception handling
- [x] No hardcoded secrets
- [x] CORS properly configured
- [x] Database connections properly closed
- [x] Error messages sanitized
- [x] OpenAPI documentation generated

## Files Created (Total: 13)

1. app/main.py (145 LOC)
2. app/api/__init__.py (5 LOC)
3. app/api/v1/__init__.py (5 LOC)
4. app/api/v1/router.py (20 LOC)
5. app/api/v1/endpoints/__init__.py (5 LOC)
6. app/api/v1/endpoints/health.py (45 LOC)
7. .env.example (18 LOC)
8. README.md (220 LOC)
9. QUICKSTART.md (95 LOC)
10. ARCHITECTURE.md (180 LOC)
11. IMPLEMENTATION_SUMMARY.md (65 LOC)
12. test_imports.py (60 LOC)
13. start_dev.sh + start_dev.bat (40 LOC)

**Total Lines of Code**: ~903 LOC
