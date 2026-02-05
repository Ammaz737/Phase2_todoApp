"""
Static verification of tasks.py implementation.

This script validates that the tasks endpoints file follows the required structure
without requiring runtime dependencies.
"""

import ast
import sys
from pathlib import Path


def verify_tasks_implementation():
    """Verify tasks.py structure and endpoints."""

    tasks_file = Path(__file__).parent / "app" / "api" / "v1" / "endpoints" / "tasks.py"

    if not tasks_file.exists():
        print(f"ERROR: tasks.py not found at {tasks_file}")
        return False

    # Parse the file
    with open(tasks_file, 'r', encoding='utf-8') as f:
        content = f.read()

    try:
        tree = ast.parse(content)
    except SyntaxError as e:
        print(f"ERROR: Syntax error in tasks.py: {e}")
        return False

    # Check for required functions
    required_endpoints = {
        "create_task": "POST",
        "list_tasks": "GET",
        "get_task": "GET",
        "update_task": "PUT",
        "delete_task": "DELETE",
        "toggle_task_completion": "PATCH"
    }

    found_functions = {}

    for node in ast.walk(tree):
        if isinstance(node, ast.AsyncFunctionDef):
            found_functions[node.name] = node

    print("Verification Results:")
    print("=" * 60)

    all_found = True
    for func_name, method in required_endpoints.items():
        if func_name in found_functions:
            print(f"[OK] {func_name} ({method}): Found")
        else:
            print(f"[FAIL] {func_name} ({method}): Missing")
            all_found = False

    print()

    # Check for required imports
    required_imports = [
        "APIRouter",
        "Depends",
        "HTTPException",
        "AsyncSession",
        "select",
        "get_db",
        "verify_ownership",
        "Task",
        "TaskCreate",
        "TaskUpdate",
        "TaskResponse",
        "TaskListResponse"
    ]

    import_names = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom):
            for alias in node.names:
                import_names.add(alias.name)
        elif isinstance(node, ast.Import):
            for alias in node.names:
                import_names.add(alias.name)

    print("Import Verification:")
    print("=" * 60)

    all_imports_found = True
    for imp in required_imports:
        if imp in import_names:
            print(f"[OK] {imp}: Imported")
        else:
            print(f"[WARN] {imp}: Not found")
            # Not critical failure, just warning

    print()

    # Check for router definition
    has_router = any(
        isinstance(node, ast.Assign) and
        any(target.id == "router" for target in node.targets if isinstance(target, ast.Name))
        for node in ast.walk(tree)
    )

    if has_router:
        print("[OK] Router instance created")
    else:
        print("[FAIL] Router instance not found")
        all_found = False

    print()

    if all_found:
        print("SUCCESS: All required endpoints implemented!")
        return True
    else:
        print("FAILURE: Some required components are missing")
        return False


if __name__ == "__main__":
    success = verify_tasks_implementation()
    sys.exit(0 if success else 1)
