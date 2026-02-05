# Implementation Plan: Authentication & Security Layer

**Branch**: `002-auth-security-layer` | **Date**: 2026-02-05 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-auth-security-layer/spec.md`

## Summary

Implement secure communication between Next.js frontend and FastAPI backend using:
- **Authentication**: Better Auth with JWT tokens (stateless)
- **Frontend**: JWT plugin, token storage, API client interceptor
- **Backend**: JWT middleware, signature verification, ownership validation
- **Authorization**: User ID matching between token and URL path

## Technical Context

**Language/Version**: Python 3.11+ (backend), TypeScript strict mode (frontend)
**Primary Dependencies**: python-jose[cryptography], Better Auth, FastAPI
**Storage**: JWT tokens in localStorage + cookies for middleware
**Testing**: Manual security testing (automated tests out of scope)
**Target Platform**: Web (Next.js frontend, FastAPI backend)
**Project Type**: Security enhancement to existing web application
**Performance Goals**: <5ms token verification (no external calls)
**Constraints**: Stateless verification, no session storage, shared secret

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Requirement | Status |
|-----------|-------------|--------|
| I. Security-First Design | JWT on every request, BETTER_AUTH_SECRET signing | ✅ PASS |
| II. Separation of Concerns | Frontend handles auth UI, backend verifies tokens | ✅ PASS |
| III. Data Ownership Isolation | user_id from token matched to URL, 403 on mismatch | ✅ PASS |
| IV. Type Safety | Pydantic models for token payload, TypeScript types | ✅ PASS |
| V. Spec-Driven Development | spec.md → plan.md → tasks.md flow followed | ✅ PASS |
| VI. Stateless Authentication | No session DB, JWT contains all claims | ✅ PASS |

**Gate Result**: ✅ ALL PRINCIPLES SATISFIED - Proceed to implementation

## Project Structure

### Artifacts (this feature)

```text
specs/002-auth-security-layer/
├── spec.md              # Feature specification
├── plan.md              # This file (implementation plan)
├── research.md          # Phase 0: Technology decisions
├── data-model.md        # Phase 1: JWT structure definition
├── contracts/
│   └── security-api.yaml # Security-related endpoints
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2: Implementation tasks (via /sp.tasks)
```

### Source Code (enhancement to existing)

```text
backend/app/
├── core/
│   └── security.py          # JWT verification, dependencies
├── main.py                  # Exception handlers (401, 403)
└── api/v1/endpoints/
    └── tasks.py             # Apply auth dependencies

frontend/
├── lib/
│   ├── auth.ts              # Better Auth client configuration
│   └── api-client.ts        # Token attachment interceptor
├── middleware.ts            # Route protection
└── components/
    └── LogoutButton.tsx     # Token clearing
```

## Implementation Phases

### Phase A: Better Auth Configuration (Frontend)

**Goal**: Enable JWT issuance and client-side token management

- Configure Better Auth with JWT plugin
- Set BETTER_AUTH_SECRET in environment
- Expose token to API client via getToken()
- Implement secure token storage (localStorage + cookies)

**Checkpoint**: Login returns JWT token, token accessible to API client

### Phase B: FastAPI JWT Middleware (Backend)

**Goal**: Server-side token verification infrastructure

- Create security.py with verify_token function
- Implement get_current_user dependency
- Extract user_id, email from token payload
- Validate signature with BETTER_AUTH_SECRET
- Validate token expiration (exp claim)

**Checkpoint**: Middleware rejects invalid/expired tokens with 401

### Phase C: Route Protection & Ownership (Backend)

**Goal**: Enforce user ownership on all endpoints

- Create verify_ownership dependency
- Compare token user_id with URL {user_id}
- Return 403 Forbidden on mismatch
- Apply to all task endpoints
- Update exception handlers for 401/403

**Checkpoint**: User A cannot access User B's tasks (403)

### Phase D: Frontend Client Integration

**Goal**: Seamless token attachment

- Update API client with token interceptor
- Attach Authorization: Bearer {token} header
- Handle 401 responses (redirect to login)
- Clear tokens on logout

**Checkpoint**: All API requests include valid token

## Key Design Decisions

### 1. JWT Location Strategy

**Decision**: Authorization header (Bearer token)

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| Authorization header | Backend agnostic, mobile-friendly, explicit | Header management | **Chosen** |
| HttpOnly cookies | Automatic, CSRF protection | Cookie complexity, CORS issues | Backup for middleware |
| localStorage only | Simple | XSS vulnerable, no SSR | Rejected |

**Rationale**: Headers work with any backend, support mobile apps, and are REST standard

### 2. User ID Source

**Decision**: Extract from JWT token claims

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| From token (sub claim) | Trusted, cannot be forged | Requires valid token | **Chosen** |
| From database lookup | Can check user status | Adds latency, defeats stateless | Rejected |
| From URL only | Simple | Can be manipulated | Rejected |

**Rationale**: Token claims are cryptographically signed, URL can be manipulated

### 3. Error Differentiation

**Decision**: Distinct 401 vs 403 responses

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| 401 vs 403 separation | Clear semantics, security audit | Slightly more complex | **Chosen** |
| Generic 401 for all | Simpler | Confuses auth vs authz | Rejected |

**Rationale**: 401 = "who are you?", 403 = "you can't do that"

## Complexity Tracking

> No violations - all design decisions align with constitution

| Principle | Compliance | Notes |
|-----------|------------|-------|
| Security-First | ✅ | JWT verified on every request |
| Separation | ✅ | Frontend handles UI, backend verifies |
| Ownership | ✅ | Token user_id matched to URL |
| Type Safety | ✅ | Pydantic model for token payload |
| Spec-Driven | ✅ | This plan follows spec |
| Stateless | ✅ | No session storage |

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Secret mismatch (frontend/backend) | High | Single .env, validation on startup |
| Clock drift causing premature expiry | Medium | 5-minute leeway in expiry check |
| Token exposure via XSS | Medium | HttpOnly cookie backup, CSP headers |
| CORS blocking auth headers | Medium | Explicit CORS configuration |

## Dependencies

```
Phase A (Better Auth) → Phase B (JWT Middleware) → Phase C (Ownership) → Phase D (Client Integration)
                                    ↓
                         All phases require BETTER_AUTH_SECRET configured
```

## Next Steps

1. Run `/sp.tasks` to generate detailed implementation tasks
2. Begin with Phase A Better Auth configuration
3. Validate each phase checkpoint before proceeding

---

## Generated Artifacts

| Artifact | Path | Status |
|----------|------|--------|
| Research | `specs/002-auth-security-layer/research.md` | ✅ Complete |
| Data Model | `specs/002-auth-security-layer/data-model.md` | ✅ Complete |
| API Contract | `specs/002-auth-security-layer/contracts/security-api.yaml` | ✅ Complete |
| Quickstart | `specs/002-auth-security-layer/quickstart.md` | ✅ Complete |
| Implementation Plan | `specs/002-auth-security-layer/plan.md` | ✅ Complete |
