"""
Task model representing a to-do item.

Each task belongs to exactly one user and cannot be transferred.
"""

from datetime import datetime
from typing import Optional
from uuid import UUID, uuid4

from sqlmodel import SQLModel, Field, Relationship


class Task(SQLModel, table=True):
    """
    Task entity representing a to-do item.

    Attributes:
        id: Unique identifier (auto-generated UUID)
        user_id: Owner's user ID (foreign key, indexed)
        title: Task title (1-200 characters)
        description: Optional detailed description (max 2000 characters)
        is_completed: Completion status (default: False)
        created_at: Task creation timestamp (UTC)
        updated_at: Last modification timestamp (UTC)
        user: Relationship to task owner
    """

    __tablename__ = "tasks"

    id: UUID = Field(
        default_factory=uuid4,
        primary_key=True,
        nullable=False
    )

    user_id: UUID = Field(
        foreign_key="users.id",
        nullable=False,
        index=True
    )

    title: str = Field(
        min_length=1,
        max_length=200,
        nullable=False
    )

    description: Optional[str] = Field(
        default=None,
        max_length=2000,
        nullable=True
    )

    is_completed: bool = Field(
        default=False,
        nullable=False,
        index=True
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.utcnow(),
        nullable=False
    )

    updated_at: datetime = Field(
        default_factory=lambda: datetime.utcnow(),
        nullable=False
    )

    # Relationships
    user: Optional["User"] = Relationship(back_populates="tasks")

    def __repr__(self) -> str:
        return f"<Task(id={self.id}, title={self.title!r}, completed={self.is_completed})>"
