# Auth Guardian Memory

## JWT Authentication Implementation

### Security Module Location
`backend/app/core/security.py`

### Key Components Implemented

1. **verify_token(token: str) -> dict**
   - Validates JWT signature using BETTER_AUTH_SECRET from config
   - Uses python-jose library with HS256 algorithm
   - Returns decoded payload with user_id in 'sub' claim
   - Raises HTTPException 401 on invalid/expired tokens

2. **get_current_user dependency**
   - Extracts Bearer token from Authorization header
   - Calls verify_token to validate and decode
   - Returns decoded user payload
   - Usage: `current_user: dict = Depends(get_current_user)`

3. **verify_ownership dependency**
   - Combines authentication + ownership verification
   - Compares path parameter user_id with token's 'sub' claim
   - Raises 403 Forbidden if mismatch
   - Usage: `user: dict = Depends(verify_ownership)` with `user_id: UUID` path param

### Token Structure Expected
```python
{
    "sub": "user-uuid-string",  # User ID (required)
    "email": "user@example.com",
    "exp": 1234567890,          # Expiration timestamp
    "iat": 1234567890           # Issued at timestamp
}
```

### Exception Handling in main.py
- Added HTTPException handler to catch all 401/403 errors
- Returns consistent JSON response format
- Includes WWW-Authenticate header for 401 responses

### Common Patterns

**Authenticated endpoint (no ownership check):**
```python
@router.get("/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    user_id = current_user["sub"]
    return {"user_id": user_id}
```

**User-specific resource (with ownership check):**
```python
@router.get("/users/{user_id}/todos")
async def get_todos(
    user_id: UUID,
    current_user: dict = Depends(verify_ownership)
):
    # user_id guaranteed to match authenticated user
    return {"todos": [...]}
```

### Security Checklist Completed
- [x] JWT verification using BETTER_AUTH_SECRET
- [x] Token extraction from Authorization header
- [x] User ownership verification
- [x] 401 Unauthorized for invalid tokens
- [x] 403 Forbidden for ownership violations
- [x] Non-leaky error messages
- [x] Dependencies properly typed with FastAPI

### Files Modified
- `backend/app/core/security.py` (created)
- `backend/app/main.py` (added HTTPException handler)
- `backend/app/core/__init__.py` (exported security functions)

### Next Steps for Auth Integration
1. Apply `Depends(verify_ownership)` to all user-specific endpoints
2. Test token validation with real Better Auth tokens
3. Implement token refresh flow if needed
4. Add rate limiting to prevent brute force attacks
