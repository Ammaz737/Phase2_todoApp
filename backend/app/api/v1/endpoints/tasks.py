"""
Task CRUD API endpoints.

This module provides RESTful operations for task management with JWT authentication
and user ownership verification.
"""

from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.core.database import get_db
from app.core.security import verify_ownership
from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, TaskListResponse


# Create router for task endpoints
router = APIRouter()


@router.post(
    "/users/{user_id}/tasks",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task",
    description="Creates a new task for the authenticated user. Requires ownership verification.",
    responses={
        201: {
            "description": "Task created successfully",
            "content": {
                "application/json": {
                    "example": {
                        "id": "550e8400-e29b-41d4-a716-446655440000",
                        "user_id": "123e4567-e89b-12d3-a456-426614174000",
                        "title": "Buy groceries",
                        "description": "Milk, bread, eggs, and vegetables",
                        "is_completed": False,
                        "created_at": "2026-02-05T10:30:00Z",
                        "updated_at": "2026-02-05T10:30:00Z"
                    }
                }
            }
        },
        401: {"description": "Unauthorized - Invalid or missing JWT token"},
        403: {"description": "Forbidden - User does not own this resource"},
        422: {"description": "Validation Error - Invalid request body"},
    }
)
async def create_task(
    user_id: UUID,
    task_data: TaskCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[dict, Depends(verify_ownership)]
) -> Task:
    """
    Create a new task for the specified user.

    Args:
        user_id: User UUID from path (must match JWT token user_id)
        task_data: Task creation data (title, description)
        db: Database session
        current_user: Authenticated user from JWT token

    Returns:
        Created task with all fields populated

    Raises:
        HTTPException 401: Invalid or missing authentication token
        HTTPException 403: User does not own this resource
        HTTPException 422: Invalid request data (Pydantic validation)
    """
    # Create new task instance
    new_task = Task(
        user_id=user_id,
        title=task_data.title,
        description=task_data.description,
        is_completed=False,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )

    # Persist to database
    db.add(new_task)
    await db.commit()
    await db.refresh(new_task)

    return new_task


@router.get(
    "/users/{user_id}/tasks",
    response_model=TaskListResponse,
    status_code=status.HTTP_200_OK,
    summary="List all tasks for a user",
    description="Returns all tasks owned by the authenticated user, sorted by creation date (newest first).",
    responses={
        200: {
            "description": "Tasks retrieved successfully",
            "content": {
                "application/json": {
                    "example": {
                        "tasks": [
                            {
                                "id": "550e8400-e29b-41d4-a716-446655440000",
                                "user_id": "123e4567-e89b-12d3-a456-426614174000",
                                "title": "Buy groceries",
                                "description": "Milk, bread, eggs",
                                "is_completed": False,
                                "created_at": "2026-02-05T10:30:00Z",
                                "updated_at": "2026-02-05T10:30:00Z"
                            },
                            {
                                "id": "660f9511-f3ac-52e5-b827-557766551111",
                                "user_id": "123e4567-e89b-12d3-a456-426614174000",
                                "title": "Finish project",
                                "description": None,
                                "is_completed": True,
                                "created_at": "2026-02-04T09:00:00Z",
                                "updated_at": "2026-02-05T15:45:00Z"
                            }
                        ],
                        "count": 2
                    }
                }
            }
        },
        401: {"description": "Unauthorized - Invalid or missing JWT token"},
        403: {"description": "Forbidden - User does not own this resource"},
    }
)
async def list_tasks(
    user_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[dict, Depends(verify_ownership)]
) -> TaskListResponse:
    """
    Retrieve all tasks for the specified user.

    Args:
        user_id: User UUID from path (must match JWT token user_id)
        db: Database session
        current_user: Authenticated user from JWT token

    Returns:
        TaskListResponse with list of tasks and total count

    Raises:
        HTTPException 401: Invalid or missing authentication token
        HTTPException 403: User does not own this resource
    """
    # Query all tasks for the user, sorted by created_at descending
    statement = (
        select(Task)
        .where(Task.user_id == user_id)
        .order_by(Task.created_at.desc())
    )

    result = await db.execute(statement)
    tasks = result.scalars().all()

    return TaskListResponse(
        tasks=list(tasks),
        count=len(tasks)
    )


@router.get(
    "/users/{user_id}/tasks/{task_id}",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
    summary="Get a specific task",
    description="Returns details of a single task. Requires ownership verification."
)
async def get_task(
    user_id: UUID,
    task_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[dict, Depends(verify_ownership)]
) -> Task:
    """
    Retrieve a specific task by ID.

    Args:
        user_id: User UUID from path (must match JWT token user_id)
        task_id: Task UUID from path
        db: Database session
        current_user: Authenticated user from JWT token

    Returns:
        Task details

    Raises:
        HTTPException 401: Invalid or missing authentication token
        HTTPException 403: User does not own this resource
        HTTPException 404: Task not found or does not belong to user
    """
    # Query task with both task_id and user_id to ensure ownership
    statement = select(Task).where(
        Task.id == task_id,
        Task.user_id == user_id
    )

    result = await db.execute(statement)
    task = result.scalar_one_or_none()

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    return task


@router.put(
    "/users/{user_id}/tasks/{task_id}",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
    summary="Update a task",
    description="Updates task fields (title, description, completion status). Only provided fields are updated."
)
async def update_task(
    user_id: UUID,
    task_id: UUID,
    task_data: TaskUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[dict, Depends(verify_ownership)]
) -> Task:
    """
    Update an existing task.

    Only fields provided in the request body will be updated.
    The updated_at timestamp is automatically refreshed.

    Args:
        user_id: User UUID from path (must match JWT token user_id)
        task_id: Task UUID from path
        task_data: Task update data (partial)
        db: Database session
        current_user: Authenticated user from JWT token

    Returns:
        Updated task

    Raises:
        HTTPException 401: Invalid or missing authentication token
        HTTPException 403: User does not own this resource
        HTTPException 404: Task not found or does not belong to user
        HTTPException 422: Invalid request data
    """
    # Fetch existing task
    statement = select(Task).where(
        Task.id == task_id,
        Task.user_id == user_id
    )

    result = await db.execute(statement)
    task = result.scalar_one_or_none()

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Update only provided fields
    update_data = task_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(task, field, value)

    # Refresh updated_at timestamp
    task.updated_at = datetime.utcnow()

    # Persist changes
    db.add(task)
    await db.commit()
    await db.refresh(task)

    return task


@router.delete(
    "/users/{user_id}/tasks/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a task",
    description="Permanently removes a task. Requires ownership verification.",
    responses={
        204: {"description": "Task deleted successfully (no content returned)"},
        401: {"description": "Unauthorized - Invalid or missing JWT token"},
        403: {"description": "Forbidden - User does not own this resource"},
        404: {"description": "Not Found - Task does not exist or does not belong to user"},
    }
)
async def delete_task(
    user_id: UUID,
    task_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[dict, Depends(verify_ownership)]
) -> None:
    """
    Delete a task permanently.

    Args:
        user_id: User UUID from path (must match JWT token user_id)
        task_id: Task UUID from path
        db: Database session
        current_user: Authenticated user from JWT token

    Returns:
        None (204 No Content)

    Raises:
        HTTPException 401: Invalid or missing authentication token
        HTTPException 403: User does not own this resource
        HTTPException 404: Task not found or does not belong to user
    """
    # Fetch task to delete
    statement = select(Task).where(
        Task.id == task_id,
        Task.user_id == user_id
    )

    result = await db.execute(statement)
    task = result.scalar_one_or_none()

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Delete task
    await db.delete(task)
    await db.commit()

    # Return None for 204 response
    return None


@router.patch(
    "/users/{user_id}/tasks/{task_id}/complete",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
    summary="Toggle task completion status",
    description="Toggles the is_completed status of a task (true -> false or false -> true)."
)
async def toggle_task_completion(
    user_id: UUID,
    task_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[dict, Depends(verify_ownership)]
) -> Task:
    """
    Toggle task completion status.

    Args:
        user_id: User UUID from path (must match JWT token user_id)
        task_id: Task UUID from path
        db: Database session
        current_user: Authenticated user from JWT token

    Returns:
        Updated task with toggled completion status

    Raises:
        HTTPException 401: Invalid or missing authentication token
        HTTPException 403: User does not own this resource
        HTTPException 404: Task not found or does not belong to user
    """
    # Fetch task
    statement = select(Task).where(
        Task.id == task_id,
        Task.user_id == user_id
    )

    result = await db.execute(statement)
    task = result.scalar_one_or_none()

    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Toggle completion status
    task.is_completed = not task.is_completed
    task.updated_at = datetime.utcnow()

    # Persist changes
    db.add(task)
    await db.commit()
    await db.refresh(task)

    return task
