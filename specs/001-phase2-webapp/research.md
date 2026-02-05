# Research: Todo Full-Stack Web Application (Phase II)

**Feature Branch**: `001-phase2-webapp`
**Date**: 2026-02-05
**Status**: Complete

## Overview

This document consolidates research findings for the Todo Full-Stack Web Application implementation. All technical decisions have been resolved based on constitution requirements and industry best practices.

---

## Decision 1: Authentication Strategy

**Decision**: Better Auth with JWT tokens (stateless)

**Rationale**:
- Constitution mandates stateless authentication (Principle VI)
- Better Auth provides built-in JWT issuance and management
- Frontend handles token storage and refresh
- Backend only verifies tokens, never stores session state
- Enables horizontal scaling without session synchronization

**Alternatives Considered**:

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| Better Auth JWT | Stateless, scalable, frontend-managed | Token size larger than session ID | **Chosen** |
| Database Sessions | Simple implementation | Violates constitution, scaling issues | Rejected |
| OAuth-only | Industry standard | Overkill for single-app auth | Rejected |

**Implementation Notes**:
- JWT signed with `BETTER_AUTH_SECRET` environment variable
- Token expiry: 24 hours (per spec assumptions)
- Frontend stores token in secure httpOnly cookie or localStorage
- Backend middleware validates signature on every request

---

## Decision 2: ORM Selection

**Decision**: SQLModel (SQLAlchemy + Pydantic integration)

**Rationale**:
- Constitution mandates SQLModel as exclusive ORM (Principle IV)
- Unified model definitions for database and API schemas
- Native Pydantic integration for request/response validation
- Type safety with Python type hints
- Async support via SQLAlchemy 2.0 engine

**Alternatives Considered**:

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| SQLModel | Pydantic + SQLAlchemy unified, typed | Newer library | **Chosen** |
| SQLAlchemy Core | Mature, flexible | Separate schema definitions | Rejected |
| Prisma | Type-safe, migrations | Python support limited | Rejected |
| Raw SQL | Maximum control | Violates constitution | Rejected |

**Implementation Notes**:
- All models inherit from `SQLModel`
- Use `Field()` for column configuration
- Relationship defined with `Relationship()` helper
- Async session with `AsyncSession` from sqlalchemy.ext.asyncio

---

## Decision 3: API URL Structure

**Decision**: User ID explicit in URL path (`/api/v1/users/{user_id}/tasks`)

**Rationale**:
- Constitution specifies this exact pattern (API & Security Standards)
- Explicit ownership visible in URL enables clear authorization checks
- RESTful resource hierarchy: User → Tasks
- Easy to audit and log access patterns
- URL-based authorization matches token claims

**Alternatives Considered**:

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| `/users/{user_id}/tasks` | Explicit, auditable, RESTful | Longer URLs | **Chosen** |
| `/tasks` (infer from token) | Shorter URLs | Implicit ownership, harder to audit | Rejected |
| Subdomain per user | Complete isolation | Complex infrastructure | Rejected |

**Implementation Notes**:
- Middleware extracts `user_id` from JWT token
- Route handler receives `user_id` from URL path
- Authorization check: `token.user_id == path.user_id`
- Mismatch returns 403 Forbidden

---

## Decision 4: Database Connection

**Decision**: Neon Serverless PostgreSQL with connection pooling

**Rationale**:
- Constitution mandates Neon Serverless PostgreSQL
- Serverless scales automatically with traffic
- Built-in connection pooling for serverless functions
- SSL/TLS encryption required
- Compatible with SQLModel/SQLAlchemy

**Implementation Notes**:
- Connection string from `DATABASE_URL` environment variable
- Use `?sslmode=require` parameter
- Connection pooling via Neon's proxy
- Async connections with `asyncpg` driver

---

## Decision 5: Frontend Framework Configuration

**Decision**: Next.js 16+ with App Router and TypeScript strict mode

**Rationale**:
- Constitution mandates Next.js App Router 16+ with TypeScript
- App Router provides React Server Components
- Strict TypeScript catches type errors at compile time
- Built-in routing and layouts

**Implementation Notes**:
- Use `app/` directory structure
- Server Components by default, Client Components marked with `"use client"`
- API client in `lib/api-client.ts`
- Better Auth integration in `lib/auth.ts`

---

## Decision 6: JWT Verification Strategy

**Decision**: FastAPI middleware with dependency injection

**Rationale**:
- Clean separation of authentication from business logic
- Reusable across all protected endpoints
- Consistent error handling (401/403)
- Easy to test in isolation

**Implementation Notes**:
```python
# Conceptual middleware structure
async def verify_jwt(authorization: str = Header(...)) -> TokenPayload:
    token = extract_bearer_token(authorization)
    payload = verify_signature(token, BETTER_AUTH_SECRET)
    return payload

async def verify_ownership(
    user_id: str,  # From URL path
    token: TokenPayload = Depends(verify_jwt)
) -> str:
    if token.user_id != user_id:
        raise HTTPException(403, "Forbidden")
    return user_id
```

---

## Decision 7: Error Handling Strategy

**Decision**: Structured error responses with HTTP status codes

**Rationale**:
- Constitution specifies HTTP status code semantics
- User-friendly messages without internal details
- Consistent format across all endpoints

**Error Response Format**:
```json
{
  "detail": "Human-readable error message",
  "code": "ERROR_CODE"
}
```

**Status Code Mapping**:
- 400: Validation errors, malformed requests
- 401: Missing or invalid JWT token
- 403: Ownership mismatch (user_id doesn't match token)
- 404: Resource not found
- 500: Unhandled server errors (logged, not exposed)

---

## Technology Stack Summary

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend Framework | Next.js App Router | 16+ |
| Frontend Language | TypeScript | Strict mode |
| Backend Framework | FastAPI | Latest |
| Backend Language | Python | 3.11+ |
| ORM | SQLModel | Latest |
| Database | Neon PostgreSQL | Serverless |
| Authentication | Better Auth | JWT |
| API Format | REST JSON | OpenAPI 3.0 |

---

## Unresolved Items

None. All technical decisions have been made based on constitution requirements and user input.

---

## References

- Constitution: `.specify/memory/constitution.md`
- Feature Spec: `specs/001-phase2-webapp/spec.md`
- Better Auth Docs: https://better-auth.com
- SQLModel Docs: https://sqlmodel.tiangolo.com
- FastAPI Docs: https://fastapi.tiangolo.com
- Neon Docs: https://neon.tech/docs
