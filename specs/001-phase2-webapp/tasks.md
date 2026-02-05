# Tasks: Todo Full-Stack Web Application (Phase II)

**Input**: Design documents from `/specs/001-phase2-webapp/`
**Prerequisites**: plan.md (required), spec.md (required), data-model.md, contracts/openapi.yaml, research.md, quickstart.md
**Branch**: `001-phase2-webapp`
**Date**: 2026-02-05

**Tests**: Tests are NOT included (unit test suite is specified as separate specification per Out of Scope)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/app/` for FastAPI application
- **Frontend**: `frontend/` for Next.js application
- Paths follow plan.md structure (web application pattern)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create backend directory structure per plan.md in backend/
- [X] T002 Create frontend directory structure per plan.md in frontend/
- [X] T003 [P] Initialize Python project with pyproject.toml in backend/
- [X] T004 [P] Initialize Next.js 16+ project with TypeScript in frontend/
- [X] T005 [P] Create requirements.txt with FastAPI, SQLModel, uvicorn, python-jose, asyncpg in backend/
- [X] T006 [P] Create .env.example with DATABASE_URL, BETTER_AUTH_SECRET, BACKEND_URL placeholders in project root
- [X] T007 [P] Create .gitignore for Python and Node.js artifacts in project root

**Checkpoint**: Both projects initialized, dependencies listed, env template ready

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [X] T008 Create environment config loader in backend/app/core/config.py
- [X] T009 Create Neon PostgreSQL async database connection in backend/app/core/database.py
- [X] T010 [P] Create User SQLModel in backend/app/models/user.py per data-model.md
- [X] T011 [P] Create Task SQLModel in backend/app/models/task.py per data-model.md
- [X] T012 Create models __init__.py exporting User and Task in backend/app/models/__init__.py
- [X] T013 [P] Create Pydantic schemas (TaskCreate, TaskUpdate, TaskResponse, TaskListResponse) in backend/app/schemas/task.py
- [X] T014 Initialize Alembic for migrations in backend/alembic/
- [X] T015 Create initial migration for users and tasks tables in backend/alembic/versions/
- [X] T016 Create FastAPI app with CORS middleware in backend/app/main.py
- [X] T017 Create health check endpoint returning {status, timestamp} in backend/app/api/v1/endpoints/health.py
- [X] T018 Create v1 API router importing all endpoint routers in backend/app/api/v1/router.py
- [X] T019 Run migration and verify database tables created via alembic upgrade head

**Checkpoint**: Database connected, models created, health check returns 200 at /api/v1/health

---

## Phase 3: User Story 1 & 6 - Authentication & Security (Priority: P1)

**Goal**: User registration, login, and secure access control

**Independent Test**: Complete signup flow, verify login redirects to dashboard, verify 401/403 responses

### Implementation for US1 & US6

- [X] T020 [US1] Create JWT verification dependency extracting token from Authorization header in backend/app/core/security.py
- [X] T021 [US1] Create verify_token function validating signature with BETTER_AUTH_SECRET in backend/app/core/security.py
- [X] T022 [US6] Create verify_ownership dependency comparing token user_id with path user_id in backend/app/core/security.py
- [X] T023 [US1] Add 401 Unauthorized exception handler in backend/app/main.py
- [X] T024 [US6] Add 403 Forbidden exception handler in backend/app/main.py
- [X] T025 [P] [US1] Configure Better Auth client in frontend/lib/auth.ts
- [X] T026 [P] [US1] Create signup page with email/password form in frontend/app/(auth)/signup/page.tsx
- [X] T027 [P] [US1] Create login page with email/password form in frontend/app/(auth)/login/page.tsx
- [X] T028 [US1] Create auth layout wrapping login/signup pages in frontend/app/(auth)/layout.tsx
- [X] T029 [US1] Create protected route middleware checking auth state in frontend/middleware.ts
- [X] T030 [US1] Create logout functionality in frontend/components/LogoutButton.tsx
- [X] T031 [US1] Create root layout with auth provider in frontend/app/layout.tsx
- [X] T032 [US1] Create landing page redirecting to login or dashboard in frontend/app/page.tsx

**Checkpoint**: Signup/login works, JWT verified on backend, 401 for missing token, 403 for wrong user_id

---

## Phase 4: User Story 2 - Create and View Tasks (Priority: P2)

**Goal**: Create new tasks, view task list, view single task

**Independent Test**: Create multiple tasks, verify they appear in list with correct details

### Implementation for US2

- [X] T033 [US2] Create POST /users/{user_id}/tasks endpoint in backend/app/api/v1/endpoints/tasks.py
- [X] T034 [US2] Create GET /users/{user_id}/tasks endpoint returning TaskListResponse in backend/app/api/v1/endpoints/tasks.py
- [X] T035 [US2] Create GET /users/{user_id}/tasks/{task_id} endpoint in backend/app/api/v1/endpoints/tasks.py
- [X] T036 [US2] Add tasks router to v1 API router in backend/app/api/v1/router.py
- [X] T037 [P] [US2] Create TypeScript Task interface matching TaskResponse in frontend/types/task.ts
- [X] T038 [P] [US2] Create API client with JWT header attachment in frontend/lib/api-client.ts
- [X] T039 [US2] Add createTask, getTasks, getTask methods to API client in frontend/lib/api-client.ts
- [X] T040 [P] [US2] Create TaskForm component for creating tasks in frontend/components/TaskForm.tsx
- [X] T041 [P] [US2] Create TaskItem component displaying single task in frontend/components/TaskItem.tsx
- [X] T042 [US2] Create TaskList component rendering task array in frontend/components/TaskList.tsx
- [X] T043 [US2] Create dashboard page with TaskList and TaskForm in frontend/app/dashboard/page.tsx
- [X] T044 [US2] Add empty state message when no tasks exist in frontend/components/TaskList.tsx

**Checkpoint**: Can create tasks, view task list, see only own tasks, empty state shows for new users

---

## Phase 5: User Story 3 - Update Task Details (Priority: P3)

**Goal**: Edit task title and description

**Independent Test**: Edit a task's title/description, verify changes persist after page refresh

### Implementation for US3

- [X] T045 [US3] Create PUT /users/{user_id}/tasks/{task_id} endpoint in backend/app/api/v1/endpoints/tasks.py
- [X] T046 [US3] Add updateTask method to API client in frontend/lib/api-client.ts
- [X] T047 [US3] Add edit mode toggle to TaskItem component in frontend/components/TaskItem.tsx
- [X] T048 [US3] Create TaskEditForm component for inline editing in frontend/components/TaskEditForm.tsx
- [X] T049 [US3] Add cancel edit functionality preserving original values in frontend/components/TaskEditForm.tsx

**Checkpoint**: Can edit task title/description, changes persist, cancel restores original

---

## Phase 6: User Story 4 - Mark Task Complete/Incomplete (Priority: P4)

**Goal**: Toggle task completion status

**Independent Test**: Toggle a task's status, verify visual state changes and data persistence

### Implementation for US4

- [X] T050 [US4] Create PATCH /users/{user_id}/tasks/{task_id}/complete endpoint in backend/app/api/v1/endpoints/tasks.py
- [X] T051 [US4] Add toggleComplete method to API client in frontend/lib/api-client.ts
- [X] T052 [US4] Add completion toggle checkbox to TaskItem component in frontend/components/TaskItem.tsx
- [X] T053 [US4] Add visual distinction (strikethrough, opacity) for completed tasks in frontend/components/TaskItem.tsx

**Checkpoint**: Can toggle completion, visual indicator shows, status persists after refresh

---

## Phase 7: User Story 5 - Delete Task (Priority: P5)

**Goal**: Permanently remove tasks with confirmation

**Independent Test**: Delete a task, verify it no longer appears in the task list

### Implementation for US5

- [X] T054 [US5] Create DELETE /users/{user_id}/tasks/{task_id} endpoint in backend/app/api/v1/endpoints/tasks.py
- [X] T055 [US5] Add deleteTask method to API client in frontend/lib/api-client.ts
- [X] T056 [US5] Add delete button to TaskItem component in frontend/components/TaskItem.tsx
- [X] T057 [US5] Create ConfirmDialog component for delete confirmation in frontend/components/ui/ConfirmDialog.tsx
- [X] T058 [US5] Wire delete confirmation dialog to TaskItem delete action in frontend/components/TaskItem.tsx

**Checkpoint**: Can delete tasks with confirmation, task removed from list, cancel preserves task

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T059 [P] Add responsive CSS for mobile screens (320px+) in frontend/app/globals.css
- [X] T060 [P] Add loading states to all API operations in frontend/components/
- [X] T061 [P] Add error toast/message component in frontend/components/ui/Toast.tsx
- [X] T062 Add error handling to all API client methods in frontend/lib/api-client.ts
- [X] T063 [P] Add input validation error display in TaskForm in frontend/components/TaskForm.tsx
- [X] T064 [P] Verify all endpoints return correct status codes per openapi.yaml in backend/
- [X] T065 Update Swagger/OpenAPI docs are generated in backend/app/main.py
- [X] T066 Run quickstart.md validation steps to verify full flow

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup) ─────────────────────────────────────────────────────────┐
     │                                                                    │
     ▼                                                                    │
Phase 2 (Foundational) ──────────────────────────────────────────────────┤
     │                                                                    │
     ▼                                                                    │
Phase 3 (US1 & US6: Auth & Security) ◄── BLOCKS ALL TASK OPERATIONS ────┤
     │                                                                    │
     ├─────────────────┬─────────────────┬─────────────────┐              │
     ▼                 ▼                 ▼                 ▼              │
Phase 4 (US2)    Phase 5 (US3)    Phase 6 (US4)    Phase 7 (US5)         │
   Create/View      Update          Toggle           Delete              │
     │                 │                 │                 │              │
     └─────────────────┴─────────────────┴─────────────────┘              │
                                │                                         │
                                ▼                                         │
                        Phase 8 (Polish) ◄────────────────────────────────┘
```

### User Story Dependencies

- **US1 & US6 (Auth + Security)**: MUST complete first - blocks all other stories
- **US2 (Create/View)**: Depends on auth; can start after Phase 3
- **US3 (Update)**: Depends on US2 (need tasks to update); can run parallel with US4, US5
- **US4 (Toggle)**: Depends on US2 (need tasks to toggle); can run parallel with US3, US5
- **US5 (Delete)**: Depends on US2 (need tasks to delete); can run parallel with US3, US4

### Within Each User Story

1. Backend endpoint before frontend integration
2. API client method before UI component
3. Core functionality before error handling
4. Story complete before moving to next priority

### Parallel Opportunities

**Phase 1 (Setup)**:
```
T003, T004, T005, T006, T007 can run in parallel
```

**Phase 2 (Foundational)**:
```
T010, T011 can run in parallel (models)
T013 can run parallel with T014 (schemas, migrations)
```

**Phase 3 (Auth)**:
```
T025, T026, T027 can run in parallel (frontend auth components)
```

**Phase 4 (Create/View)**:
```
T037, T038 can run in parallel (types, client setup)
T040, T041 can run in parallel (form, item components)
```

---

## Implementation Strategy

### MVP First (User Stories 1-2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 & 6 (Auth + Security)
4. Complete Phase 4: User Story 2 (Create/View)
5. **STOP and VALIDATE**: Test auth + CRUD independently
6. Deploy/demo if ready - this is your MVP!

### Incremental Delivery

```
Phase 1 + Phase 2 → Foundation ready
     ↓
+ Phase 3 (US1 & US6) → Auth works → Demo login/signup
     ↓
+ Phase 4 (US2) → MVP! → Demo create/view tasks
     ↓
+ Phase 5 (US3) → Edit works → Demo task updates
     ↓
+ Phase 6 (US4) → Toggle works → Demo completion tracking
     ↓
+ Phase 7 (US5) → Delete works → Demo full CRUD
     ↓
+ Phase 8 → Polish → Production ready
```

### Parallel Team Strategy

With multiple developers after Phase 3 (Auth) completes:

- **Developer A**: US3 (Update) + US4 (Toggle) - backend endpoints
- **Developer B**: US5 (Delete) + Polish - frontend components
- **Developer C**: All frontend integration for US3, US4, US5

---

## Summary

| Phase | Story | Task Count | Parallel Tasks |
|-------|-------|------------|----------------|
| 1 | Setup | 7 | 5 |
| 2 | Foundational | 12 | 3 |
| 3 | US1 & US6 | 13 | 4 |
| 4 | US2 | 12 | 4 |
| 5 | US3 | 5 | 0 |
| 6 | US4 | 4 | 0 |
| 7 | US5 | 5 | 0 |
| 8 | Polish | 8 | 5 |
| **Total** | | **66** | **21** |

---

## Notes

- [P] tasks = different files, no dependencies within phase
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
