"""
Verification script to test all backend imports.

This script validates that all modules can be imported successfully
without runtime errors.
"""

import sys
from pathlib import Path

# Add backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))


def test_imports():
    """Test all critical imports."""
    print("Testing backend imports...")

    try:
        # Core imports
        print("✓ Testing core imports...")
        from app.core.config import settings
        from app.core.database import get_db, init_db, close_db
        print(f"  - Settings loaded: {settings.PROJECT_NAME}")

        # Model imports
        print("✓ Testing model imports...")
        from app.models.task import Task
        from app.models.user import User
        print("  - Models imported successfully")

        # Schema imports
        print("✓ Testing schema imports...")
        from app.schemas.task import TaskCreate, TaskResponse
        print("  - Schemas imported successfully")

        # API imports
        print("✓ Testing API imports...")
        from app.api.v1.endpoints.health import router as health_router
        from app.api.v1.router import router as v1_router
        print("  - API routers imported successfully")

        # Main app import
        print("✓ Testing main application...")
        from app.main import app
        print(f"  - FastAPI app created: {app.title}")

        print("\n✅ All imports successful!")
        return True

    except Exception as e:
        print(f"\n❌ Import failed: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = test_imports()
    sys.exit(0 if success else 1)
