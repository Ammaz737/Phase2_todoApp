---
id: 1
title: Todo WebApp Constitution Creation
stage: constitution
date: 2026-02-05
surface: agent
model: claude-opus-4-5-thinking
feature: none
branch: 001-phase2-webapp
user: Muhammad Ammaz
command: /sp.constitution
labels: ["constitution", "governance", "security", "architecture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests:
  - null
---

## Prompt

```text
Project: Todo Full-Stack Web Application – Spec-Driven Implementation

Core principles:
- Security-first design (JWT verification on every request)
- Separation of concerns between Next.js frontend and FastAPI backend
- Data ownership isolation per authenticated user
- Maintainability through typed models and schema validation
- Spec-driven reproducibility using Claude Code + Spec-Kit Plus

Architecture standards:
- Frontend: Next.js 16+ App Router, TypeScript
- Backend: Python FastAPI with SQLModel ORM
- Database: Neon Serverless PostgreSQL
- Authentication: Better Auth with JWT tokens
- Communication: RESTful JSON API

API standards:
- All endpoints prefixed with /api/{user_id}/tasks
- JWT token required in Authorization: Bearer <token>
- HTTP status codes strictly followed
- Input validation via Pydantic/SQLModel schemas
- Ownership enforced on every query

Security requirements:
- JWT signature verification using BETTER_AUTH_SECRET
- User ID from token must match URL parameter
- No cross-user data access allowed
- Token expiry enforced
- 401 on missing/invalid token
- 403 on ownership mismatch

Coding standards:
- Typed interfaces across boundary
- No raw SQL – SQLModel only
- Async endpoints in FastAPI
- Reusable API client in frontend
- Environment variables for secrets only

Constraints:
- Must implement all 5 basic features from Phase I
- Stateless backend authentication
- Responsive UI required
- No session stored in backend DB
- Follow REST conventions

Success criteria:
- User can only access own tasks
- All 6 endpoints implemented and secured
- JWT verified on backend
- Data persists in Neon DB
- Frontend ↔ backend integration working
- Zero unauthorized data leakage
```

## Response snapshot

Created constitution v1.0.0 for Todo Full-Stack Web Application with 6 core principles:

1. **Security-First Design**: JWT verification on every request, OWASP Top 10 prevention
2. **Separation of Concerns**: Next.js frontend / FastAPI backend / Neon PostgreSQL database
3. **Data Ownership Isolation**: User ID matching, 403 on ownership mismatch
4. **Type Safety & Schema Validation**: Pydantic/SQLModel on backend, TypeScript on frontend
5. **Spec-Driven Development**: Specs before code, PHR documentation required
6. **Stateless Authentication**: No session storage, JWT contains all claims

Added sections for Architecture Standards, API & Security Standards (6 endpoints defined), Development Workflow, and Governance with compliance checklist.

## Outcome

- ✅ Impact: Established foundational governance document for Phase II web application
- 🧪 Tests: N/A (governance document)
- 📁 Files: .specify/memory/constitution.md created
- 🔁 Next prompts: /sp.specify to create feature specification, /sp.plan to create implementation plan
- 🧠 Reflection: Constitution captures all user requirements comprehensively with testable principles

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): PASS - All placeholders filled, no bracket tokens remaining
- Prompt variant (if applicable): Standard constitution creation
- Next experiment (smallest change to try): N/A - First constitution
