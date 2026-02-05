# Research: Authentication & Security Layer

**Feature Branch**: `002-auth-security-layer`
**Date**: 2026-02-05
**Purpose**: Resolve technical decisions and document best practices for JWT authentication

---

## Decision 1: JWT Library for Python

**Decision**: python-jose[cryptography]

**Rationale**:
- Most widely used JWT library for FastAPI projects
- Supports HS256 (required algorithm)
- Cryptography backend provides native performance
- Well-documented integration with FastAPI security dependencies

**Alternatives Considered**:
| Library | Pros | Cons | Verdict |
|---------|------|------|---------|
| python-jose | FastAPI standard, feature-rich | Requires cryptography | **Chosen** |
| PyJWT | Simpler, lighter | Less FastAPI integration docs | Rejected |
| Authlib | OAuth2 support | Overkill for JWT-only | Rejected |

---

## Decision 2: Token Storage Strategy

**Decision**: Dual storage (localStorage + cookie)

**Rationale**:
- localStorage: Easy access for API client via JavaScript
- Cookie (SameSite=Lax): Accessible to Next.js middleware (SSR)
- Provides flexibility for both client-side and server-side token access

**Implementation**:
```typescript
// On login success:
localStorage.setItem('token', jwt);
document.cookie = `token=${jwt}; path=/; SameSite=Lax; max-age=${60*60*24*7}`;

// API client reads from localStorage
// Middleware reads from cookies
```

**Alternatives Considered**:
| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| Dual (localStorage + cookie) | Flexible, SSR compatible | Slight complexity | **Chosen** |
| localStorage only | Simple | No SSR middleware access | Rejected |
| HttpOnly cookie only | XSS protected | Can't read in JS easily | Rejected |

---

## Decision 3: FastAPI Dependency Pattern

**Decision**: Cascading dependencies with verify_ownership

**Rationale**:
- get_current_user: Extracts and validates JWT (returns user dict)
- verify_ownership: Chains get_current_user + validates URL user_id
- Single dependency per endpoint covers both auth and authz

**Implementation Pattern**:
```python
async def get_current_user(credentials: HTTPAuthorizationCredentials) -> dict:
    # Extract token, verify signature, return payload

async def verify_ownership(user_id: UUID, current_user: dict) -> dict:
    # Call get_current_user implicitly via Depends
    # Compare token user_id with path user_id
    # Raise 403 if mismatch
```

**Alternatives Considered**:
| Pattern | Pros | Cons | Verdict |
|---------|------|------|---------|
| Cascading dependencies | Clean, DRY | Implicit chaining | **Chosen** |
| Separate middleware | Cleaner separation | More boilerplate | Rejected |
| Manual in each route | Flexible | Code duplication | Rejected |

---

## Decision 4: Token Claims Structure

**Decision**: Standard JWT claims with user_id as 'sub'

**Claims Structure**:
```json
{
  "sub": "550e8400-e29b-41d4-a716-446655440000",  // user_id (UUID)
  "email": "user@example.com",
  "iat": 1707177600,                               // issued at
  "exp": 1707264000                                // expiration (24h)
}
```

**Rationale**:
- 'sub' (subject) is the standard claim for user identifier
- Email included for display purposes
- 24-hour expiry balances security and UX

---

## Decision 5: Error Response Format

**Decision**: Standardized JSON error responses

**Format**:
```json
{
  "detail": "Human-readable error message",
  "code": "MACHINE_READABLE_CODE"
}
```

**Error Codes**:
| HTTP | Code | Detail |
|------|------|--------|
| 401 | UNAUTHORIZED | "Authentication required" |
| 401 | TOKEN_INVALID | "Invalid or malformed token" |
| 401 | TOKEN_EXPIRED | "Token has expired" |
| 403 | FORBIDDEN | "Access denied to this resource" |

---

## Decision 6: Token Expiry Leeway

**Decision**: 5-minute clock drift tolerance

**Rationale**:
- Prevents false rejections from minor clock differences
- python-jose supports leeway parameter
- Industry standard practice

**Implementation**:
```python
jwt.decode(token, secret, algorithms=["HS256"], options={"leeway": 300})
```

---

## Best Practices Applied

### Security Best Practices

1. **Never log tokens**: Token values must not appear in logs
2. **Validate on every request**: No caching of validation results
3. **Timing-safe comparison**: Use secrets.compare_digest for comparisons
4. **Fail secure**: Default to rejection on any error
5. **Minimal claims**: Only include necessary data in tokens

### FastAPI Best Practices

1. **HTTPBearer security scheme**: Proper OpenAPI documentation
2. **Depends() for injection**: Clean, testable dependencies
3. **HTTPException for errors**: Consistent error handling
4. **Async handlers**: Non-blocking token verification

### Frontend Best Practices

1. **Centralized API client**: Single point for token attachment
2. **Interceptor pattern**: Automatic header attachment
3. **Error boundary**: Graceful 401 handling with redirect
4. **Token cleanup**: Clear on logout and expiry

---

## References

- [FastAPI Security Documentation](https://fastapi.tiangolo.com/tutorial/security/)
- [python-jose Documentation](https://python-jose.readthedocs.io/)
- [Better Auth JWT Plugin](https://www.better-auth.com/docs/concepts/session-management)
- [JWT Best Practices RFC 8725](https://datatracker.ietf.org/doc/html/rfc8725)
