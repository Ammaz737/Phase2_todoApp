---
id: 3
title: Auth Security Layer Implementation Plan
stage: plan
date: 2026-02-05
surface: agent
model: claude-opus-4-5-thinking
feature: 002-auth-security-layer
branch: 002-auth-security-layer
user: Muhammad Ammaz
command: /sp.plan
labels: ["planning", "authentication", "security", "jwt", "implementation"]
links:
  spec: specs/002-auth-security-layer/spec.md
  plan: specs/002-auth-security-layer/plan.md
files:
  - specs/002-auth-security-layer/plan.md
  - specs/002-auth-security-layer/research.md
  - specs/002-auth-security-layer/data-model.md
  - specs/002-auth-security-layer/contracts/security-api.yaml
  - specs/002-auth-security-layer/quickstart.md
tests: []
---

## Prompt

/sp.plan

Spec 2 – Authentication & Security

1) Architecture Sketch
- Frontend (Next.js): Better Auth, JWT issuance, API client interceptor, Protected pages
- Backend (FastAPI): JWT middleware, token decoder, current_user dependency, ownership filters

2) Implementation Phases
- Phase A: Better Auth configuration
- Phase B: FastAPI Middleware
- Phase C: Route Protection
- Phase D: Frontend Client

3) Decisions & Tradeoffs
- JWT Location: Authorization header (chosen)
- User ID Source: From token (chosen)
- Error Strategy: 401 vs 403 separation (chosen)

4) Validation Strategy, Documentation, Risks

## Response

Created comprehensive implementation plan for Authentication & Security Layer.

### Artifacts Generated

| Artifact | Path |
|----------|------|
| Implementation Plan | `specs/002-auth-security-layer/plan.md` |
| Research Decisions | `specs/002-auth-security-layer/research.md` |
| Data Model | `specs/002-auth-security-layer/data-model.md` |
| Security API Contract | `specs/002-auth-security-layer/contracts/security-api.yaml` |
| Quickstart Guide | `specs/002-auth-security-layer/quickstart.md` |

### Implementation Phases

1. **Phase A - Better Auth**: Configure JWT plugin, expose token to client
2. **Phase B - JWT Middleware**: Create verify_token, get_current_user dependencies
3. **Phase C - Route Protection**: Implement verify_ownership, apply to endpoints
4. **Phase D - Frontend Client**: Token interceptor, 401 handling

### Key Decisions

1. **JWT Location**: Authorization header (backend agnostic, mobile-friendly)
2. **User ID Source**: Token claims (cryptographically signed, tamper-proof)
3. **Error Strategy**: 401 for auth, 403 for authz (clear semantics)
4. **Token Storage**: Dual (localStorage + cookies for SSR)
5. **Expiry Leeway**: 5-minute clock drift tolerance

### Constitution Check: ✅ ALL PRINCIPLES SATISFIED

## Outcome

Plan complete. Ready for `/sp.tasks` to generate implementation tasks.
