# Data Model: Todo Full-Stack Web Application (Phase II)

**Feature Branch**: `001-phase2-webapp`
**Date**: 2026-02-05
**Source**: Feature specification `spec.md`

## Overview

This document defines the data entities, their attributes, relationships, and validation rules for the Todo Full-Stack Web Application.

---

## Entity: User

Represents an authenticated individual who owns tasks.

### Attributes

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | Primary Key, Auto-generated | Unique identifier |
| `email` | String | Required, Unique, Max 255 chars | User's email address |
| `name` | String | Optional, Max 100 chars | Display name |
| `created_at` | DateTime | Auto-generated, UTC | Account creation timestamp |
| `updated_at` | DateTime | Auto-updated, UTC | Last modification timestamp |

### Notes

- Password is managed by Better Auth, not stored in this table
- User ID from Better Auth maps to this table's `id`
- Email must be valid format (validated by Better Auth)

### Relationships

- **User → Tasks**: One-to-Many (a user owns zero or more tasks)

---

## Entity: Task

Represents a to-do item belonging to a specific user.

### Attributes

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | Primary Key, Auto-generated | Unique identifier |
| `user_id` | UUID | Foreign Key → User.id, Required, Indexed | Owner of the task |
| `title` | String | Required, Min 1 char, Max 200 chars | Task title |
| `description` | String | Optional, Max 2000 chars | Detailed description |
| `is_completed` | Boolean | Default: false | Completion status |
| `created_at` | DateTime | Auto-generated, UTC | Task creation timestamp |
| `updated_at` | DateTime | Auto-updated, UTC | Last modification timestamp |

### Validation Rules

1. **Title**: Cannot be empty or whitespace-only
2. **User ID**: Must reference an existing user
3. **Ownership**: All queries must filter by `user_id`

### Relationships

- **Task → User**: Many-to-One (each task belongs to exactly one user)

### Indexes

| Index Name | Columns | Purpose |
|------------|---------|---------|
| `idx_task_user_id` | `user_id` | Fast lookup of user's tasks |
| `idx_task_user_completed` | `user_id`, `is_completed` | Filter by completion status |
| `idx_task_user_created` | `user_id`, `created_at` | Sort by creation date |

---

## Entity Relationship Diagram

```
┌─────────────────────┐       ┌─────────────────────────┐
│        User         │       │          Task           │
├─────────────────────┤       ├─────────────────────────┤
│ id: UUID (PK)       │──────<│ id: UUID (PK)           │
│ email: String       │   1:N │ user_id: UUID (FK)      │
│ name: String?       │       │ title: String           │
│ created_at: DateTime│       │ description: String?    │
│ updated_at: DateTime│       │ is_completed: Boolean   │
└─────────────────────┘       │ created_at: DateTime    │
                              │ updated_at: DateTime    │
                              └─────────────────────────┘
```

---

## SQLModel Definitions

### User Model

```python
from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from sqlmodel import SQLModel, Field, Relationship

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(max_length=255, unique=True, index=True)
    name: Optional[str] = Field(default=None, max_length=100)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    tasks: List["Task"] = Relationship(back_populates="user")
```

### Task Model

```python
class Task(SQLModel, table=True):
    __tablename__ = "tasks"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    is_completed: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    user: Optional[User] = Relationship(back_populates="tasks")
```

---

## Pydantic Schemas (API Layer)

### Task Schemas

```python
from pydantic import BaseModel, Field
from datetime import datetime
from uuid import UUID
from typing import Optional

class TaskCreate(BaseModel):
    """Request body for creating a task"""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)

class TaskUpdate(BaseModel):
    """Request body for updating a task"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)

class TaskResponse(BaseModel):
    """Response body for a task"""
    id: UUID
    user_id: UUID
    title: str
    description: Optional[str]
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class TaskListResponse(BaseModel):
    """Response body for list of tasks"""
    tasks: list[TaskResponse]
    count: int
```

---

## State Transitions

### Task Completion Status

```
┌────────────────┐    toggle    ┌────────────────┐
│   Incomplete   │ <─────────── │   Completed    │
│ is_completed:  │ ───────────> │ is_completed:  │
│    false       │    toggle    │    true        │
└────────────────┘              └────────────────┘
```

- Initial state: `is_completed = false`
- Toggle operation switches between states
- No intermediate states

---

## Database Migrations

### Initial Migration (001_initial_schema)

```sql
-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- Create tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_task_user_id ON tasks(user_id);
CREATE INDEX idx_task_user_completed ON tasks(user_id, is_completed);
CREATE INDEX idx_task_user_created ON tasks(user_id, created_at DESC);
```

---

## Data Integrity Rules

1. **Cascade Delete**: When a user is deleted, all their tasks are deleted
2. **Ownership Immutable**: `user_id` cannot be changed after task creation
3. **Timestamps Auto-Update**: `updated_at` refreshed on every modification
4. **No Orphan Tasks**: Tasks must always have a valid `user_id`

---

## Security Considerations

1. **Query Filtering**: All task queries MUST include `WHERE user_id = :current_user_id`
2. **No Cross-User Access**: Application layer enforces ownership before database query
3. **UUID Primary Keys**: Non-sequential IDs prevent enumeration attacks
4. **Password Not Stored**: Authentication handled by Better Auth externally
