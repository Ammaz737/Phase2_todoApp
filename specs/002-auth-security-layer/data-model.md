# Data Model: Authentication & Security Layer

**Feature Branch**: `002-auth-security-layer`
**Date**: 2026-02-05
**Source**: Feature specification `spec.md`

## Overview

This document defines the data structures for JWT-based authentication and authorization in the Todo Full-Stack Web Application.

---

## Entity: JWT Token

Represents a user's authenticated session as a stateless, signed token.

### Token Structure (Payload)

| Claim | Type | Required | Description |
|-------|------|----------|-------------|
| `sub` | UUID (string) | Yes | Subject - the user's unique identifier |
| `email` | String | Yes | User's email address for display |
| `iat` | Integer (Unix timestamp) | Yes | Issued At - when token was created |
| `exp` | Integer (Unix timestamp) | Yes | Expiration - when token becomes invalid |

### Example Payload

```json
{
  "sub": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "iat": 1707177600,
  "exp": 1707264000
}
```

### Token Validation Rules

1. **Signature**: MUST be valid HMAC-SHA256 signature using BETTER_AUTH_SECRET
2. **Expiration**: `exp` MUST be greater than current timestamp (with 5-min leeway)
3. **Subject**: `sub` MUST be a valid UUID format
4. **Algorithm**: MUST be HS256 (reject others)

### Token Lifecycle

```
┌─────────────┐    login    ┌─────────────┐    24 hours   ┌─────────────┐
│   No Token  │ ──────────► │   Valid     │ ─────────────► │   Expired   │
│   (401)     │             │   (200)     │                │   (401)     │
└─────────────┘             └─────────────┘                └─────────────┘
       ▲                           │                              │
       │         logout            │                              │
       └───────────────────────────┴──────────────────────────────┘
```

---

## Entity: Current User (Extracted Identity)

Represents the authenticated user's identity extracted from a valid JWT token.

### Attributes

| Field | Type | Source | Description |
|-------|------|--------|-------------|
| `user_id` | UUID | Token `sub` claim | Unique user identifier |
| `email` | String | Token `email` claim | User's email address |

### Pydantic Model

```python
from pydantic import BaseModel
from uuid import UUID

class TokenPayload(BaseModel):
    """Validated JWT token payload"""
    sub: UUID      # user_id
    email: str
    iat: int       # issued at timestamp
    exp: int       # expiration timestamp

    @property
    def user_id(self) -> UUID:
        return self.sub
```

---

## Entity: Authorization Context

Represents the context needed to validate a user's access to a resource.

### Attributes

| Field | Type | Source | Description |
|-------|------|--------|-------------|
| `token_user_id` | UUID | From JWT token | User ID from authentication |
| `path_user_id` | UUID | From URL path | User ID from request URL |
| `is_authorized` | Boolean | Computed | Whether access is allowed |

### Authorization Logic

```
IF token is missing OR invalid:
    RETURN 401 Unauthorized

IF token.user_id != path.user_id:
    RETURN 403 Forbidden

IF resource.user_id != token.user_id:
    RETURN 404 Not Found  # Prevent enumeration

ELSE:
    PROCEED with request
```

---

## Entity: Error Response

Represents standardized error responses for authentication/authorization failures.

### Attributes

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `detail` | String | Yes | Human-readable error message |
| `code` | String | Yes | Machine-readable error code |

### Error Response Schema

```python
from pydantic import BaseModel

class ErrorResponse(BaseModel):
    """Standardized error response"""
    detail: str
    code: str
```

### Error Codes

| HTTP Status | Code | Detail Message |
|-------------|------|----------------|
| 401 | `UNAUTHORIZED` | "Authentication required" |
| 401 | `TOKEN_INVALID` | "Invalid or malformed token" |
| 401 | `TOKEN_EXPIRED` | "Token has expired" |
| 401 | `TOKEN_SIGNATURE_INVALID` | "Token signature verification failed" |
| 403 | `FORBIDDEN` | "Access denied to this resource" |
| 403 | `OWNERSHIP_MISMATCH` | "You do not have permission to access this resource" |

---

## Relationships

```
┌─────────────────────────────────────────────────────────────────┐
│                      Request Flow                               │
│                                                                 │
│  ┌──────────┐         ┌─────────────┐         ┌─────────────┐   │
│  │ Frontend │ ──────► │ JWT Token   │ ──────► │ Current     │   │
│  │ Request  │  Bearer │ (Header)    │ Decode  │ User        │   │
│  └──────────┘  Token  └─────────────┘         └─────────────┘   │
│                                                      │          │
│                                                      ▼          │
│  ┌──────────┐         ┌─────────────┐         ┌─────────────┐   │
│  │ Resource │ ◄────── │ Ownership   │ ◄────── │ Path        │   │
│  │ (Task)   │ Filter  │ Check       │ Compare │ user_id     │   │
│  └──────────┘  by ID  └─────────────┘         └─────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Security Considerations

1. **Token Signing**: HMAC-SHA256 with minimum 32-character secret
2. **No Sensitive Data**: Tokens should not contain passwords or PII beyond email
3. **Short Expiration**: 24 hours balances security and user experience
4. **Stateless Verification**: No database lookup required for validation
5. **Constant-Time Comparison**: Prevent timing attacks on signature verification

---

## Configuration Requirements

| Variable | Required | Format | Description |
|----------|----------|--------|-------------|
| `BETTER_AUTH_SECRET` | Yes | String (32+ chars) | JWT signing secret |
| `TOKEN_EXPIRY_HOURS` | No | Integer (default: 24) | Token lifetime |
| `TOKEN_LEEWAY_SECONDS` | No | Integer (default: 300) | Clock drift tolerance |
