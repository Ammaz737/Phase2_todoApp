"""Add password_hash to users table

Revision ID: 002_add_password_hash
Revises: 001_initial_schema
Create Date: 2026-02-05

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '002_add_password_hash'
down_revision: Union[str, None] = '001_initial_schema'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add password_hash column to users table."""
    # Add password_hash column with a default value for existing rows
    op.add_column(
        'users',
        sa.Column('password_hash', sa.String(255), nullable=True)
    )

    # Set a placeholder hash for any existing users (they'll need to reset password)
    # This is a bcrypt hash of "changeme123" - users should change this
    op.execute(
        "UPDATE users SET password_hash = '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.FVnWQCNeJ6mZMO' WHERE password_hash IS NULL"
    )

    # Now make the column NOT NULL
    op.alter_column('users', 'password_hash', nullable=False)


def downgrade() -> None:
    """Remove password_hash column from users table."""
    op.drop_column('users', 'password_hash')
