# Quickstart: Authentication & Security Layer

**Feature Branch**: `002-auth-security-layer`
**Date**: 2026-02-05

## Prerequisites

- Node.js 20+ (for Next.js frontend)
- Python 3.11+ (for FastAPI backend)
- Existing Todo_App project with Phase 1 implementation
- BETTER_AUTH_SECRET configured in environment

---

## Environment Setup

### 1. Configure Shared Secret

Both frontend and backend must use the **same** secret for JWT signing/verification.

**Backend** (`backend/.env`):
```env
BETTER_AUTH_SECRET=your-secret-key-minimum-32-characters-long
```

**Frontend** (`frontend/.env.local`):
```env
BETTER_AUTH_SECRET=your-secret-key-minimum-32-characters-long
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 2. Generate a Secure Secret

```bash
# Generate 32-character secret
openssl rand -base64 32
```

---

## Backend Security Setup

### 1. Verify Dependencies

Ensure `requirements.txt` includes:
```
python-jose[cryptography]>=3.3.0
```

### 2. Test Token Verification

```python
# Test in Python shell
from backend.app.core.security import verify_token

# This should work with a valid token
token = "eyJ..."  # From Better Auth login
payload = verify_token(token)
print(f"User ID: {payload['sub']}")
```

### 3. Start Backend

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

---

## Frontend Auth Setup

### 1. Verify Better Auth Configuration

Check `frontend/lib/auth.ts` includes:
- JWT token issuance
- Token accessible via getToken()
- Dual storage (localStorage + cookies)

### 2. Start Frontend

```bash
cd frontend
npm run dev
```

---

## Verification Steps

### Test 1: Unauthenticated Request (Should Fail)

```bash
curl http://localhost:8000/api/v1/users/550e8400-e29b-41d4-a716-446655440000/tasks
```

**Expected Response:**
```json
{"detail": "Authentication required", "code": "UNAUTHORIZED"}
```

### Test 2: Authenticated Request (Should Succeed)

```bash
# Replace TOKEN with actual JWT from login
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
USER_ID="550e8400-e29b-41d4-a716-446655440000"

curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8000/api/v1/users/$USER_ID/tasks
```

**Expected Response:**
```json
{"tasks": [], "count": 0}
```

### Test 3: Ownership Violation (Should Fail)

```bash
# Use User A's token but User B's URL
TOKEN="eyJhbG..."  # User A's token
USER_B_ID="different-user-uuid"

curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8000/api/v1/users/$USER_B_ID/tasks
```

**Expected Response:**
```json
{"detail": "Access denied to this resource", "code": "FORBIDDEN"}
```

### Test 4: Expired Token (Should Fail)

```bash
# Use an expired token
EXPIRED_TOKEN="eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0IiwiZXhwIjoxNjAwMDAwMDAwfQ.xxx"

curl -H "Authorization: Bearer $EXPIRED_TOKEN" \
  http://localhost:8000/api/v1/users/$USER_ID/tasks
```

**Expected Response:**
```json
{"detail": "Token has expired", "code": "TOKEN_EXPIRED"}
```

---

## Frontend Verification

### Test 5: Login Flow

1. Navigate to http://localhost:3000/login
2. Enter valid credentials
3. Verify redirect to dashboard
4. Open DevTools > Application > Storage
5. Confirm token in localStorage AND cookies

### Test 6: API Request Inspection

1. Navigate to dashboard
2. Open DevTools > Network tab
3. Trigger a task operation (create, list, etc.)
4. Verify request includes `Authorization: Bearer <token>` header

### Test 7: Logout

1. Click logout button
2. Verify redirect to login page
3. Check localStorage is cleared
4. Check cookie is deleted

---

## Common Issues

### 1. "Token signature verification failed"

**Cause**: Secret mismatch between frontend and backend
**Solution**: Ensure BETTER_AUTH_SECRET is identical in both .env files

### 2. "Token has expired" immediately after login

**Cause**: Server clock drift or incorrect exp claim
**Solution**: Check server time synchronization, verify 5-minute leeway is applied

### 3. 401 on all requests even with valid token

**Cause**: Token not being attached to requests
**Solution**:
- Check API client interceptor is active
- Verify token exists in storage
- Check Authorization header format is "Bearer {token}"

### 4. 403 when accessing own resources

**Cause**: User ID mismatch between token and URL
**Solution**:
- Decode token at jwt.io to see actual user_id
- Ensure URL uses correct user_id from token

### 5. CORS errors on authenticated requests

**Cause**: CORS not configured for Authorization header
**Solution**:
- Add Authorization to allow_headers in FastAPI CORS config
- Ensure allow_credentials=True

---

## Security Checklist

Before deploying:

- [ ] BETTER_AUTH_SECRET is at least 32 characters
- [ ] Secret is not committed to version control
- [ ] All task endpoints require authentication
- [ ] Ownership check applied to all task endpoints
- [ ] 401 returned for missing/invalid tokens
- [ ] 403 returned for ownership violations
- [ ] 404 returned for tasks owned by others (prevent enumeration)
- [ ] Tokens expire after 24 hours
- [ ] Frontend clears tokens on logout
- [ ] No sensitive data in token payload

---

## Next Steps

1. Run `/sp.tasks` to generate detailed implementation tasks
2. Implement Phase A (Better Auth configuration)
3. Implement Phase B (JWT middleware)
4. Implement Phase C (Route protection)
5. Implement Phase D (Frontend client)
6. Run security verification tests
