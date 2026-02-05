"""
Pydantic schemas for Task API endpoints.

These schemas handle request validation and response serialization
for task-related operations.
"""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field, ConfigDict


class TaskCreate(BaseModel):
    """
    Request schema for creating a new task.

    Attributes:
        title: Task title (1-200 characters, required)
        description: Optional detailed description (max 2000 characters)
    """

    title: str = Field(
        ...,
        min_length=1,
        max_length=200,
        description="Task title"
    )

    description: Optional[str] = Field(
        None,
        max_length=2000,
        description="Detailed description of the task"
    )


class TaskUpdate(BaseModel):
    """
    Request schema for updating an existing task.

    All fields are optional. Only provided fields will be updated.

    Attributes:
        title: New task title (1-200 characters)
        description: New description (max 2000 characters)
        is_completed: New completion status
    """

    title: Optional[str] = Field(
        None,
        min_length=1,
        max_length=200,
        description="Task title"
    )

    description: Optional[str] = Field(
        None,
        max_length=2000,
        description="Detailed description of the task"
    )

    is_completed: Optional[bool] = Field(
        None,
        description="Task completion status"
    )


class TaskResponse(BaseModel):
    """
    Response schema for a single task.

    Attributes:
        id: Task UUID
        user_id: Owner's user UUID
        title: Task title
        description: Task description (may be None)
        is_completed: Completion status
        created_at: Creation timestamp (UTC)
        updated_at: Last update timestamp (UTC)
    """

    id: UUID
    user_id: UUID
    title: str
    description: Optional[str]
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TaskListResponse(BaseModel):
    """
    Response schema for a list of tasks.

    Attributes:
        tasks: List of task objects
        count: Total number of tasks in the list
    """

    tasks: list[TaskResponse]
    count: int
