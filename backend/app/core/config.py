"""
Environment configuration loader using pydantic-settings.

This module loads and validates environment variables required for the application.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Database configuration
    DATABASE_URL: str

    # Better Auth configuration
    BETTER_AUTH_SECRET: str
    BETTER_AUTH_URL: str = "http://localhost:3000"

    # Application configuration
    DEBUG: bool = False
    PROJECT_NAME: str = "Todo Full-Stack API"
    API_V1_PREFIX: str = "/api/v1"

    # CORS configuration
    BACKEND_CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


# Global settings instance
settings = Settings()
