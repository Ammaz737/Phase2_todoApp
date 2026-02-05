<!--
SYNC IMPACT REPORT
==================
Version change: [NEW] → 1.0.0
Bump rationale: Initial constitution creation (MAJOR)

Added Principles:
- I. Security-First Design
- II. Separation of Concerns
- III. Data Ownership Isolation
- IV. Type Safety & Schema Validation
- V. Spec-Driven Development
- VI. Stateless Authentication

Added Sections:
- Architecture Standards
- API & Security Standards
- Development Workflow
- Governance

Templates Status:
- ✅ plan-template.md: Compatible (Constitution Check section present)
- ✅ spec-template.md: Compatible (Requirements/Success Criteria align)
- ✅ tasks-template.md: Compatible (Phase structure supports security tasks)
- ✅ phr-template.prompt.md: No changes needed

Deferred Items: None
-->

# Todo Full-Stack Web Application Constitution

## Core Principles

### I. Security-First Design

All system interactions MUST be protected by authentication and authorization checks.

- JWT token verification MUST occur on every API request
- JWT signature MUST be verified using `BETTER_AUTH_SECRET`
- Token expiry MUST be enforced; expired tokens return 401 Unauthorized
- No endpoint may process requests without valid authentication
- Security vulnerabilities (OWASP Top 10) MUST be prevented by design

**Rationale**: A multi-user application handling personal task data requires robust security to prevent unauthorized access and data breaches.

### II. Separation of Concerns

Frontend and backend MUST be independently deployable and maintainable.

- **Frontend**: Next.js 16+ App Router with TypeScript handles all UI rendering and client-side logic
- **Backend**: FastAPI (Python) handles all business logic, data persistence, and API contracts
- **Database**: Neon Serverless PostgreSQL is the single source of truth for persistent data
- **Authentication**: Better Auth manages user identity; backend verifies JWT tokens
- No business logic in the frontend; no UI rendering in the backend

**Rationale**: Clear boundaries enable independent scaling, testing, and team ownership while reducing coupling.

### III. Data Ownership Isolation

Every user MUST only access their own data. Cross-user data access is prohibited.

- User ID from JWT token MUST match the `{user_id}` parameter in API routes
- Database queries MUST filter by `user_id` on every operation
- 403 Forbidden MUST be returned on ownership mismatch
- No query may retrieve data belonging to another user
- Row-level security principles MUST be enforced at the application layer

**Rationale**: Multi-tenant applications require strict data isolation to maintain user privacy and trust.

### IV. Type Safety & Schema Validation

All data crossing system boundaries MUST be validated through typed schemas.

- Backend: Pydantic/SQLModel schemas MUST validate all request/response payloads
- Frontend: TypeScript interfaces MUST mirror backend schemas
- Database: SQLModel MUST be the exclusive ORM; no raw SQL permitted
- Invalid data MUST be rejected with 400 Bad Request and descriptive errors
- All models MUST have explicit type annotations

**Rationale**: Type safety catches errors at compile/validation time, reducing runtime failures and improving maintainability.

### V. Spec-Driven Development

All features MUST be specified before implementation using Claude Code + Spec-Kit Plus.

- Feature specifications MUST exist in `specs/<feature>/spec.md` before coding
- Implementation plans MUST exist in `specs/<feature>/plan.md` before development
- Tasks MUST be defined in `specs/<feature>/tasks.md` with acceptance criteria
- Changes MUST be traceable to specifications
- Prompt History Records (PHRs) MUST document all significant development interactions

**Rationale**: Spec-driven development ensures reproducibility, maintains documentation, and enables AI-assisted development workflows.

### VI. Stateless Authentication

Backend MUST NOT store session state. All authentication state resides in JWT tokens.

- No session table in the database for authentication purposes
- JWT token contains all claims needed for authorization
- Token refresh handled by Better Auth on the frontend
- Backend validates tokens but never persists session data
- Horizontal scaling enabled without session synchronization

**Rationale**: Stateless authentication simplifies backend architecture, enables horizontal scaling, and aligns with RESTful principles.

## Architecture Standards

The following technology stack and patterns are MANDATORY for this project:

| Component | Technology | Version/Specification |
|-----------|------------|----------------------|
| Frontend Framework | Next.js App Router | 16+ |
| Frontend Language | TypeScript | Strict mode enabled |
| Backend Framework | FastAPI | Latest stable |
| Backend Language | Python | 3.11+ |
| ORM | SQLModel | Latest stable |
| Database | Neon Serverless PostgreSQL | Managed service |
| Authentication | Better Auth | JWT tokens |
| API Protocol | RESTful JSON | HTTP/1.1 or HTTP/2 |

**Project Structure**:

```
Todo_App/
├── frontend/           # Next.js App Router
│   ├── app/            # Route handlers and pages
│   ├── components/     # Reusable UI components
│   └── lib/            # API client and utilities
├── backend/            # FastAPI application
│   ├── app/
│   │   ├── api/v1/     # Versioned API routes
│   │   ├── core/       # Config, security, dependencies
│   │   ├── models/     # SQLModel database models
│   │   └── schemas/    # Pydantic request/response schemas
│   └── alembic/        # Database migrations
├── specs/              # Feature specifications
└── history/            # PHRs and ADRs
```

## API & Security Standards

### Endpoint Convention

All task-related endpoints MUST follow this pattern:

```
/api/v1/users/{user_id}/tasks
/api/v1/users/{user_id}/tasks/{task_id}
```

### Required Endpoints (6 Total)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/v1/users/{user_id}/tasks` | Create a new task |
| GET | `/api/v1/users/{user_id}/tasks` | List all user tasks |
| GET | `/api/v1/users/{user_id}/tasks/{task_id}` | Get specific task |
| PUT | `/api/v1/users/{user_id}/tasks/{task_id}` | Update task |
| DELETE | `/api/v1/users/{user_id}/tasks/{task_id}` | Delete task |
| PATCH | `/api/v1/users/{user_id}/tasks/{task_id}/complete` | Mark task complete |

### HTTP Status Codes

| Code | Meaning | When to Use |
|------|---------|-------------|
| 200 | OK | Successful GET, PUT, PATCH |
| 201 | Created | Successful POST |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Invalid input/schema validation failure |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | User ID mismatch (ownership violation) |
| 404 | Not Found | Resource does not exist |
| 500 | Internal Server Error | Unhandled server exception |

### Authentication Flow

1. Client includes JWT in `Authorization: Bearer <token>` header
2. Backend middleware extracts and validates JWT signature
3. Backend extracts `user_id` claim from token
4. Backend compares token `user_id` with URL `{user_id}` parameter
5. Request proceeds only if all checks pass

## Development Workflow

### Environment Configuration

All secrets MUST be stored in environment variables, never hardcoded:

```env
# Required environment variables
DATABASE_URL=postgresql://...        # Neon connection string
BETTER_AUTH_SECRET=...               # JWT signing secret
BETTER_AUTH_URL=...                  # Auth service URL
BACKEND_URL=...                      # API base URL
```

### Coding Standards

- **Async Required**: All FastAPI endpoints MUST use `async def`
- **No Raw SQL**: All database operations via SQLModel ORM
- **Reusable Client**: Frontend MUST use a centralized API client in `lib/`
- **Responsive UI**: Frontend MUST be mobile-responsive
- **Error Boundaries**: Both frontend and backend MUST handle errors gracefully

### Feature Requirements (Phase II)

The 5 basic features from Phase I MUST be implemented:

1. **Add Task**: Create new tasks with title and optional description
2. **View Tasks**: Display all tasks for the authenticated user
3. **Update Task**: Modify task title, description, or status
4. **Delete Task**: Remove tasks permanently
5. **Mark Complete**: Toggle task completion status

## Governance

### Constitution Authority

This constitution supersedes all other practices. Any conflict between this document and other guidance MUST be resolved in favor of the constitution.

### Amendment Process

1. Propose amendment with rationale and impact analysis
2. Document in ADR if architecturally significant
3. Update constitution with version increment
4. Propagate changes to dependent templates
5. Create PHR documenting the amendment

### Version Policy

- **MAJOR**: Breaking changes to principles or security model
- **MINOR**: New principle added or existing principle expanded
- **PATCH**: Clarifications, typos, non-semantic refinements

### Compliance Verification

All pull requests MUST verify:

- [ ] JWT authentication implemented on affected endpoints
- [ ] User ID ownership check present
- [ ] Input validation via Pydantic schemas
- [ ] No raw SQL queries
- [ ] Async endpoints used
- [ ] TypeScript types match backend schemas

### Guidance Reference

For runtime development guidance and agent instructions, see `CLAUDE.md` in the repository root.

**Version**: 1.0.0 | **Ratified**: 2026-02-05 | **Last Amended**: 2026-02-05
