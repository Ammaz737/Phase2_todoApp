"""Initial schema: users and tasks tables

Revision ID: 001_initial_schema
Revises:
Create Date: 2026-02-05 20:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001_initial_schema'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create users and tasks tables with appropriate indexes."""

    # Create users table
    op.create_table(
        'users',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email')
    )

    # Create index on email for fast lookups
    op.create_index('idx_users_email', 'users', ['email'], unique=True)

    # Create tasks table
    op.create_table(
        'tasks',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.String(length=2000), nullable=True),
        sa.Column('is_completed', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # Create composite indexes for common query patterns
    op.create_index('idx_task_user_id', 'tasks', ['user_id'])
    op.create_index('idx_task_is_completed', 'tasks', ['is_completed'])
    op.create_index('idx_task_user_completed', 'tasks', ['user_id', 'is_completed'])
    op.create_index('idx_task_user_created', 'tasks', ['user_id', 'created_at'], postgresql_using='btree')


def downgrade() -> None:
    """Drop all tables and indexes."""

    # Drop indexes first
    op.drop_index('idx_task_user_created', table_name='tasks')
    op.drop_index('idx_task_user_completed', table_name='tasks')
    op.drop_index('idx_task_is_completed', table_name='tasks')
    op.drop_index('idx_task_user_id', table_name='tasks')

    # Drop tasks table (will cascade)
    op.drop_table('tasks')

    # Drop users indexes
    op.drop_index('idx_users_email', table_name='users')

    # Drop users table
    op.drop_table('users')
