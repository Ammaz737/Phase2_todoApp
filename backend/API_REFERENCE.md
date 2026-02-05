# Task API Quick Reference

## Base URL
```
http://localhost:8000/api/v1
```

## Authentication
All endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer {jwt_token}
```

The JWT token must contain a `sub` claim with the user's UUID, which must match the `user_id` in the path.

## Endpoints

### 1. Create Task
**POST** `/users/{user_id}/tasks`

**Request Body:**
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread"  // optional
}
```

**Response:** `201 Created`
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "is_completed": false,
  "created_at": "2026-02-05T10:30:00Z",
  "updated_at": "2026-02-05T10:30:00Z"
}
```

### 2. List Tasks
**GET** `/users/{user_id}/tasks`

**Response:** `200 OK`
```json
{
  "tasks": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Buy groceries",
      "description": "Milk, eggs, bread",
      "is_completed": false,
      "created_at": "2026-02-05T10:30:00Z",
      "updated_at": "2026-02-05T10:30:00Z"
    }
  ],
  "count": 1
}
```

**Notes:**
- Tasks sorted by `created_at` descending (newest first)
- Returns empty array if no tasks exist

### 3. Get Task
**GET** `/users/{user_id}/tasks/{task_id}`

**Response:** `200 OK`
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "is_completed": false,
  "created_at": "2026-02-05T10:30:00Z",
  "updated_at": "2026-02-05T10:30:00Z"
}
```

**Errors:**
- `404 Not Found`: Task doesn't exist or doesn't belong to user

### 4. Update Task
**PUT** `/users/{user_id}/tasks/{task_id}`

**Request Body:** (all fields optional)
```json
{
  "title": "Buy groceries and supplies",
  "description": "Milk, eggs, bread, cleaning supplies",
  "is_completed": true
}
```

**Response:** `200 OK`
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries and supplies",
  "description": "Milk, eggs, bread, cleaning supplies",
  "is_completed": true,
  "created_at": "2026-02-05T10:30:00Z",
  "updated_at": "2026-02-05T11:45:00Z"  // automatically updated
}
```

**Notes:**
- Only provided fields are updated
- `updated_at` automatically refreshed
- Can update single field (e.g., only `title`)

**Errors:**
- `404 Not Found`: Task doesn't exist or doesn't belong to user
- `422 Unprocessable Entity`: Invalid field values

### 5. Delete Task
**DELETE** `/users/{user_id}/tasks/{task_id}`

**Response:** `204 No Content`
(No response body)

**Notes:**
- Permanent deletion (cannot be undone)
- Idempotent (second delete returns 404)

**Errors:**
- `404 Not Found`: Task doesn't exist or doesn't belong to user

### 6. Toggle Task Completion
**PATCH** `/users/{user_id}/tasks/{task_id}/complete`

**Response:** `200 OK`
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "is_completed": true,  // toggled
  "created_at": "2026-02-05T10:30:00Z",
  "updated_at": "2026-02-05T12:00:00Z"  // automatically updated
}
```

**Notes:**
- Toggles `is_completed`: `false` → `true` or `true` → `false`
- `updated_at` automatically refreshed

**Errors:**
- `404 Not Found`: Task doesn't exist or doesn't belong to user

## Common Error Responses

### 401 Unauthorized
```json
{
  "detail": "Invalid or expired token"
}
```

**Causes:**
- Missing Authorization header
- Invalid JWT token
- Expired JWT token
- Token signature verification failed

### 403 Forbidden
```json
{
  "detail": "Access denied to this resource"
}
```

**Causes:**
- Token `user_id` doesn't match path `user_id`
- User trying to access another user's resources

### 404 Not Found
```json
{
  "detail": "Task not found"
}
```

**Causes:**
- Task ID doesn't exist
- Task exists but belongs to another user
- Task was deleted

### 422 Unprocessable Entity
```json
{
  "detail": [
    {
      "loc": ["body", "title"],
      "msg": "String should have at least 1 characters",
      "type": "string_too_short"
    }
  ]
}
```

**Causes:**
- Invalid request body format
- Missing required fields
- Field values violate constraints (e.g., title too long)

## Validation Rules

### Title
- **Required** for creation
- Minimum length: 1 character
- Maximum length: 200 characters
- Cannot be empty or whitespace-only

### Description
- **Optional** (can be null)
- Maximum length: 2000 characters

### is_completed
- **Optional** (defaults to `false` on creation)
- Boolean: `true` or `false`

## cURL Examples

### Create Task
```bash
curl -X POST http://localhost:8000/api/v1/users/550e8400-e29b-41d4-a716-446655440000/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}'
```

### List Tasks
```bash
curl http://localhost:8000/api/v1/users/550e8400-e29b-41d4-a716-446655440000/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Task
```bash
curl http://localhost:8000/api/v1/users/550e8400-e29b-41d4-a716-446655440000/tasks/660e8400-e29b-41d4-a716-446655440001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Update Task
```bash
curl -X PUT http://localhost:8000/api/v1/users/550e8400-e29b-41d4-a716-446655440000/tasks/660e8400-e29b-41d4-a716-446655440001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries and supplies", "is_completed": true}'
```

### Toggle Completion
```bash
curl -X PATCH http://localhost:8000/api/v1/users/550e8400-e29b-41d4-a716-446655440000/tasks/660e8400-e29b-41d4-a716-446655440001/complete \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Delete Task
```bash
curl -X DELETE http://localhost:8000/api/v1/users/550e8400-e29b-41d4-a716-446655440000/tasks/660e8400-e29b-41d4-a716-446655440001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## JavaScript/TypeScript Examples

### Fetch API
```typescript
const BASE_URL = 'http://localhost:8000/api/v1';
const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const JWT_TOKEN = 'your_jwt_token_here';

// Create task
const createTask = async (title: string, description?: string) => {
  const response = await fetch(`${BASE_URL}/users/${USER_ID}/tasks`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${JWT_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, description }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
  }

  return await response.json();
};

// List tasks
const listTasks = async () => {
  const response = await fetch(`${BASE_URL}/users/${USER_ID}/tasks`, {
    headers: {
      'Authorization': `Bearer ${JWT_TOKEN}`,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
  }

  return await response.json();
};

// Toggle completion
const toggleTask = async (taskId: string) => {
  const response = await fetch(`${BASE_URL}/users/${USER_ID}/tasks/${taskId}/complete`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${JWT_TOKEN}`,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
  }

  return await response.json();
};

// Delete task
const deleteTask = async (taskId: string) => {
  const response = await fetch(`${BASE_URL}/users/${USER_ID}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${JWT_TOKEN}`,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
  }

  // 204 No Content - no response body
};
```

## Rate Limiting (Future Enhancement)

Not currently implemented. Future considerations:
- Maximum 100 requests per minute per user
- Maximum 1000 tasks per user
- Bulk operations endpoint for batch creation

## Pagination (Future Enhancement)

Not currently implemented for `/users/{user_id}/tasks`. Future parameters:
- `?limit=20` - Number of tasks to return
- `?offset=0` - Skip N tasks
- `?filter=completed` - Filter by completion status
- `?sort=created_at:desc` - Sort order

## OpenAPI Documentation

Interactive API documentation available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- OpenAPI JSON: `http://localhost:8000/openapi.json`
