# Database Agent Memory - Neon PostgreSQL Operations

## Key Learnings - Todo App Phase 2 Implementation

### Async SQLAlchemy with Neon PostgreSQL

**Connection Configuration:**
- Always use `NullPool` for Neon (external pooling)
- Convert `postgresql://` to `postgresql+asyncpg://` for async driver
- Set connection timeout to 10s for serverless environments
- Disable JIT with `server_settings: {"jit": "off"}` for Neon optimization

**Best Practices:**
```python
engine = create_async_engine(
    DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://"),
    echo=DEBUG,
    poolclass=NullPool,
    connect_args={"server_settings": {"jit": "off"}, "timeout": 10}
)
```

### SQLModel Pattern for Async

**Timestamp Pattern (UTC-aware):**
```python
from datetime import datetime, timezone

created_at: datetime = Field(
    default_factory=lambda: datetime.now(timezone.utc),
    nullable=False
)
```

**UUID Primary Keys:**
```python
from uuid import UUID, uuid4

id: UUID = Field(default_factory=uuid4, primary_key=True, nullable=False)
```

**Relationships with Cascade:**
```python
# Parent side (User)
tasks: List["Task"] = Relationship(
    back_populates="user",
    sa_relationship_kwargs={"cascade": "all, delete-orphan"}
)

# Child side (Task)
user: Optional["User"] = Relationship(back_populates="tasks")
```

### Alembic Async Configuration

**Critical env.py pattern:**
1. Import ALL models before creating metadata
2. Convert URL to async driver in async function
3. Use `asyncio.run()` for online migrations
4. Set `compare_type=True` and `compare_server_default=True`

**Migration file pattern:**
- Use PostgreSQL-specific types: `postgresql.UUID(as_uuid=True)`
- Create indexes AFTER table creation
- Drop indexes BEFORE dropping tables in downgrade
- Use `server_default='false'` for boolean columns

### Index Strategy

**Composite indexes for query patterns:**
1. Single column: `idx_task_user_id ON tasks(user_id)` - ownership filter
2. Composite filter: `idx_task_user_completed ON tasks(user_id, is_completed)` - filtered lists
3. Composite sort: `idx_task_user_created ON tasks(user_id, created_at)` - sorted lists

**Rule:** Create indexes matching WHERE clause combinations in queries.

### Pydantic v2 Schema Patterns

**ORM Conversion:**
```python
class TaskResponse(BaseModel):
    # fields...

    model_config = ConfigDict(from_attributes=True)  # Pydantic v2
```

**Optional Updates:**
```python
class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    # All fields optional for PATCH operations
```

### Common Mistakes Avoided

1. **Don't use `datetime.utcnow()`** - deprecated, use `datetime.now(timezone.utc)`
2. **Don't forget NullPool** - Neon manages pooling, app-level pools cause issues
3. **Don't use sync driver** - asyncpg required for async operations
4. **Don't skip index creation** - critical for query performance at scale
5. **Don't expose database errors** - always catch and return generic messages

### Security Checklist

- [x] UUID primary keys (non-sequential)
- [x] Foreign key constraints with CASCADE
- [x] No passwords in database (Better Auth handles)
- [x] All timestamps UTC-aware
- [x] Indexes on user_id for row-level filtering
- [x] Environment variables for credentials
- [x] Type validation at Pydantic layer

### Performance Optimizations Applied

1. **Connection pooling**: Delegated to Neon external pooler
2. **Index coverage**: All common queries use indexes
3. **Lazy loading**: Relationships loaded on demand
4. **Async throughout**: Non-blocking I/O for all DB operations
5. **Minimal data transfer**: Pydantic schemas exclude unnecessary fields

### Files Created (Reference)

```
backend/app/core/config.py       - Environment settings
backend/app/core/database.py     - Async DB connection
backend/app/models/user.py       - User SQLModel
backend/app/models/task.py       - Task SQLModel
backend/app/schemas/task.py      - API validation schemas
backend/alembic/env.py           - Alembic async environment
backend/alembic/versions/001_*.py - Initial migration
```

### Next Phase Requirements

**Phase 3 (Authentication) will need:**
- User lookup by email (index already exists)
- JWT token validation
- Row-level security enforcement (user_id filter)
- Protected endpoint decorators

**Database readiness:**
- Users table ready for Better Auth integration
- Indexes optimized for auth queries
- UUID compatibility verified
