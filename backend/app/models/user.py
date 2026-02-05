"""
User model representing authenticated users.

User data is stored with hashed passwords for authentication.
Passwords are hashed using bcrypt before storage.
"""

from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4

from sqlmodel import SQLModel, Field, Relationship


class User(SQLModel, table=True):
    """
    User entity representing an authenticated individual.

    Attributes:
        id: Unique identifier (auto-generated UUID)
        email: User's email address (unique, indexed)
        name: Optional display name
        password_hash: Bcrypt hashed password
        created_at: Account creation timestamp (UTC)
        updated_at: Last modification timestamp (UTC)
        tasks: Relationship to user's tasks
    """

    __tablename__ = "users"

    id: UUID = Field(
        default_factory=uuid4,
        primary_key=True,
        nullable=False
    )

    email: str = Field(
        max_length=255,
        unique=True,
        index=True,
        nullable=False
    )

    name: Optional[str] = Field(
        default=None,
        max_length=100,
        nullable=True
    )

    password_hash: str = Field(
        max_length=255,
        nullable=False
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
    tasks: List["Task"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email})>"
