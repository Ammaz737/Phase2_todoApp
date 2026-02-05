# Implementation Plan: Todo Full-Stack Web Application (Phase II)

**Branch**: `001-phase2-webapp` | **Date**: 2026-02-05 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-phase2-webapp/spec.md`

## Summary

Transform the console Todo application into a multi-user web application with:
- **Authentication**: Better Auth with JWT tokens (stateless)
- **Frontend**: Next.js 16+ App Router with TypeScript
- **Backend**: FastAPI with SQLModel ORM
- **Database**: Neon Serverless PostgreSQL
- **Security**: User ownership isolation on all endpoints

## Technical Context

**Language/Version**: Python 3.11+ (backend), TypeScript strict mode (frontend)
**Primary Dependencies**: FastAPI, SQLModel, Next.js 16+, Better Auth
**Storage**: Neon Serverless PostgreSQL
**Testing**: pytest (backend), Jest (frontend) - separate spec
**Target Platform**: Web (responsive: 320px+)
**Project Type**: Web application (frontend + backend)
**Performance Goals**: <2s page load, <200ms API response
**Constraints**: Stateless JWT auth, no raw SQL, async endpoints only
**Scale/Scope**: Multi-user, ~100 tasks per user initial target

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Requirement | Status |
|-----------|-------------|--------|
| I. Security-First Design | JWT on every request, BETTER_AUTH_SECRET signing | ✅ PASS |
| II. Separation of Concerns | Next.js frontend + FastAPI backend + Neon DB | ✅ PASS |
| III. Data Ownership Isolation | user_id in path, ownership check, 403 on mismatch | ✅ PASS |
| IV. Type Safety | SQLModel + Pydantic schemas + TypeScript interfaces | ✅ PASS |
| V. Spec-Driven Development | spec.md → plan.md → tasks.md flow followed | ✅ PASS |
| VI. Stateless Authentication | No session DB, JWT contains all claims | ✅ PASS |

**Gate Result**: ✅ ALL PRINCIPLES SATISFIED - Proceed to implementation

## Project Structure

### Documentation (this feature)

```text
specs/001-phase2-webapp/
├── spec.md              # Feature specification
├── plan.md              # This file (implementation plan)
├── research.md          # Phase 0: Technology decisions
├── data-model.md        # Phase 1: Entity definitions
├── quickstart.md        # Phase 1: Setup guide
├── contracts/
│   └── openapi.yaml     # Phase 1: API contract
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2: Implementation tasks (via /sp.tasks)
```

### Source Code (repository root)

```text
Todo_App/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── endpoints/
│   │   │       │   └── tasks.py      # Task CRUD endpoints
│   │   │       └── router.py         # API router
│   │   ├── core/
│   │   │   ├── config.py             # Environment config
│   │   │   ├── database.py           # Neon connection
│   │   │   └── security.py           # JWT verification
│   │   ├── models/
│   │   │   ├── user.py               # User SQLModel
│   │   │   └── task.py               # Task SQLModel
│   │   ├── schemas/
│   │   │   └── task.py               # Pydantic schemas
│   │   └── main.py                   # FastAPI app entry
│   ├── alembic/                      # Database migrations
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx        # Login page
│   │   │   └── signup/page.tsx       # Signup page
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Task dashboard
│   │   ├── layout.tsx                # Root layout
│   │   └── page.tsx                  # Landing/redirect
│   ├── components/
│   │   ├── TaskList.tsx              # Task list component
│   │   ├── TaskItem.tsx              # Single task display
│   │   ├── TaskForm.tsx              # Create/edit form
│   │   └── ui/                       # Shared UI components
│   ├── lib/
│   │   ├── api-client.ts             # Centralized API client
│   │   └── auth.ts                   # Better Auth config
│   ├── types/
│   │   └── task.ts                   # TypeScript interfaces
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.local
│
├── specs/
├── history/
├── CLAUDE.md
└── .env.example
```

**Structure Decision**: Web application pattern selected per constitution (frontend + backend separation)

## Implementation Phases

### Phase 1: Foundation

**Goal**: Project scaffolding with database connection

- Initialize backend with FastAPI + SQLModel
- Initialize frontend with Next.js App Router
- Configure Neon PostgreSQL connection
- Create SQLModel schemas (User, Task)
- Basic health endpoint (no auth)

**Checkpoint**: Database connected, models created, health check returns 200

### Phase 2: Security Layer

**Goal**: Authentication and authorization

- Configure Better Auth in frontend
- Implement JWT verification middleware in FastAPI
- Create ownership check dependency
- Wire up 401/403 error responses
- Test auth flow end-to-end

**Checkpoint**: Signup/login works, token verified on backend, ownership enforced

### Phase 3: API Implementation

**Goal**: Complete CRUD endpoints

- POST /users/{user_id}/tasks (create)
- GET /users/{user_id}/tasks (list)
- GET /users/{user_id}/tasks/{task_id} (read)
- PUT /users/{user_id}/tasks/{task_id} (update)
- DELETE /users/{user_id}/tasks/{task_id} (delete)
- PATCH /users/{user_id}/tasks/{task_id}/complete (toggle)

**Checkpoint**: All 6 endpoints functional, swagger docs complete

### Phase 4: Frontend Integration

**Goal**: Connect UI to backend

- API client with token attachment
- Protected route middleware
- Task list page
- Task CRUD operations in UI
- Error handling and loading states

**Checkpoint**: Full user journey works (signup → create task → view → edit → complete → delete)

### Phase 5: Polish & Validation

**Goal**: Quality assurance

- Responsive design verification
- Security audit (401/403 coverage)
- Error message UX
- Edge case handling
- Documentation updates

**Checkpoint**: All success criteria from spec verified

## Key Design Decisions

### 1. Authentication Strategy

**Decision**: Better Auth JWT (stateless)

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| Better Auth JWT | Stateless, scalable | Token size | **Chosen** |
| Database sessions | Simple | Scaling issues | Rejected |

**Rationale**: Constitution mandates stateless auth (Principle VI)

### 2. API URL Structure

**Decision**: `/api/v1/users/{user_id}/tasks`

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| Explicit user_id in path | Auditable, RESTful | Longer URLs | **Chosen** |
| Infer from token | Shorter | Implicit | Rejected |

**Rationale**: Constitution specifies explicit path pattern

### 3. ORM Selection

**Decision**: SQLModel

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| SQLModel | Pydantic + SQLAlchemy unified | Newer | **Chosen** |
| SQLAlchemy core | Mature | Separate schemas | Rejected |

**Rationale**: Constitution mandates SQLModel (Principle IV)

## Complexity Tracking

> No violations - all design decisions align with constitution

| Principle | Compliance | Notes |
|-----------|------------|-------|
| Security-First | ✅ | JWT middleware on all task routes |
| Separation | ✅ | frontend/ and backend/ directories |
| Ownership | ✅ | user_id check on every query |
| Type Safety | ✅ | SQLModel + Pydantic + TypeScript |
| Spec-Driven | ✅ | This plan follows spec |
| Stateless | ✅ | No session storage |

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Better Auth integration complexity | Medium | Follow official Next.js integration guide |
| Neon cold starts | Low | Use connection pooling, warm-up endpoint |
| JWT token size | Low | Only include essential claims |

## Dependencies

```
Phase 1 (Foundation) → Phase 2 (Security) → Phase 3 (API) → Phase 4 (Frontend) → Phase 5 (Polish)
                                    ↓
                              All phases require Phase 1 database
```

## Next Steps

1. Run `/sp.tasks` to generate detailed implementation tasks
2. Begin with Phase 1 foundation tasks
3. Validate each phase checkpoint before proceeding

---

## Generated Artifacts

| Artifact | Path | Status |
|----------|------|--------|
| Research | `specs/001-phase2-webapp/research.md` | ✅ Complete |
| Data Model | `specs/001-phase2-webapp/data-model.md` | ✅ Complete |
| API Contract | `specs/001-phase2-webapp/contracts/openapi.yaml` | ✅ Complete |
| Quickstart | `specs/001-phase2-webapp/quickstart.md` | ✅ Complete |
| Implementation Plan | `specs/001-phase2-webapp/plan.md` | ✅ Complete |
