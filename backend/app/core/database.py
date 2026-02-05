"""
Async database connection configuration for Neon PostgreSQL.

This module sets up the async SQLAlchemy engine and session factory
optimized for Neon Serverless PostgreSQL with asyncpg driver.
"""

import ssl
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.pool import NullPool
from sqlmodel import SQLModel

from app.core.config import settings


# Convert postgresql:// to postgresql+asyncpg:// for async driver
# Also remove sslmode parameter as asyncpg handles it differently
DATABASE_URL = settings.DATABASE_URL.replace(
    "postgresql://", "postgresql+asyncpg://"
)

# Remove sslmode from URL as asyncpg uses 'ssl' connect_arg instead
if "?sslmode=" in DATABASE_URL:
    DATABASE_URL = DATABASE_URL.split("?sslmode=")[0]
elif "&sslmode=" in DATABASE_URL:
    # Handle case where sslmode is not the first parameter
    parts = DATABASE_URL.split("&sslmode=")
    if len(parts) > 1:
        # Remove sslmode and everything until next & or end
        remaining = parts[1].split("&", 1)
        DATABASE_URL = parts[0] + ("&" + remaining[1] if len(remaining) > 1 else "")

# Create SSL context for Neon PostgreSQL
ssl_context = ssl.create_default_context()
ssl_context.check_hostname = False
ssl_context.verify_mode = ssl.CERT_NONE

# Create async engine optimized for Neon Serverless
# - NullPool: Neon handles connection pooling externally
# - echo: SQL logging for debugging (disable in production)
# - ssl: Required for Neon PostgreSQL connections
engine = create_async_engine(
    DATABASE_URL,
    echo=settings.DEBUG,
    poolclass=NullPool,
    connect_args={
        "server_settings": {"jit": "off"},  # Optimize for Neon
        "timeout": 10,
        "ssl": ssl_context,  # Use ssl instead of sslmode for asyncpg
    },
)

# Async session factory
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    FastAPI dependency for database sessions.

    Yields an async session and ensures proper cleanup.

    Usage:
        @app.get("/items")
        async def read_items(db: AsyncSession = Depends(get_db)):
            ...
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db() -> None:
    """
    Initialize database by creating all tables.

    NOTE: In production, use Alembic migrations instead.
    This is useful for development and testing.
    """
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)


async def close_db() -> None:
    """
    Close database connections gracefully.

    Should be called during application shutdown.
    """
    await engine.dispose()
