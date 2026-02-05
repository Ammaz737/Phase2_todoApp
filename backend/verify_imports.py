"""
Verification script to test imports and basic functionality.

This script verifies that all modules can be imported correctly
and that the basic configuration is working.
"""

import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))


def test_config_import():
    """Test configuration module import."""
    try:
        from app.core.config import settings
        print("✓ Config module imported successfully")
        print(f"  - Project: {settings.PROJECT_NAME}")
        print(f"  - Debug mode: {settings.DEBUG}")
        return True
    except Exception as e:
        print(f"✗ Config import failed: {e}")
        return False


def test_database_import():
    """Test database module import."""
    try:
        from app.core.database import engine, get_db, AsyncSessionLocal
        print("✓ Database module imported successfully")
        print(f"  - Engine: {engine}")
        return True
    except Exception as e:
        print(f"✗ Database import failed: {e}")
        return False


def test_models_import():
    """Test models import."""
    try:
        from app.models import User, Task
        print("✓ Models imported successfully")
        print(f"  - User table: {User.__tablename__}")
        print(f"  - Task table: {Task.__tablename__}")
        return True
    except Exception as e:
        print(f"✗ Models import failed: {e}")
        return False


def test_schemas_import():
    """Test schemas import."""
    try:
        from app.schemas import TaskCreate, TaskUpdate, TaskResponse, TaskListResponse
        print("✓ Schemas imported successfully")
        print(f"  - TaskCreate fields: {TaskCreate.model_fields.keys()}")
        print(f"  - TaskResponse fields: {TaskResponse.model_fields.keys()}")
        return True
    except Exception as e:
        print(f"✗ Schemas import failed: {e}")
        return False


def main():
    """Run all verification tests."""
    print("=" * 60)
    print("Backend Module Verification")
    print("=" * 60)
    print()

    results = []
    results.append(test_config_import())
    print()
    results.append(test_database_import())
    print()
    results.append(test_models_import())
    print()
    results.append(test_schemas_import())
    print()

    print("=" * 60)
    if all(results):
        print("✓ All modules verified successfully!")
        print("=" * 60)
        return 0
    else:
        print("✗ Some modules failed verification")
        print("=" * 60)
        return 1


if __name__ == "__main__":
    sys.exit(main())
