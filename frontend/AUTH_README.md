# Frontend Authentication Setup

This document describes the authentication implementation for the Todo App frontend.

## Overview

The authentication system uses JWT tokens stored in both localStorage and cookies for a hybrid approach that supports:
- Client-side auth state management
- Server-side middleware route protection
- Persistent sessions (7-day default)

## Architecture

### Token Storage Strategy

**Dual Storage Approach:**
1. **localStorage** - Primary client-side storage
2. **Cookies** - Enables server-side middleware checks

**Why Both?**
- Next.js middleware runs server-side and cannot access localStorage
- Cookies allow middleware to check auth before page load
- localStorage provides easy client-side access

### File Structure

```
frontend/
├── app/
│   ├── (auth)/                 # Auth route group
│   │   ├── layout.tsx          # Auth pages wrapper (branding)
│   │   ├── login/page.tsx      # Login form
│   │   └── signup/page.tsx     # Signup form
│   ├── dashboard/page.tsx      # Protected dashboard (placeholder)
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Landing page with redirect
├── components/
│   └── LogoutButton.tsx        # Reusable logout component
├── lib/
│   └── auth.ts                 # Auth client utilities
└── middleware.ts               # Route protection
```

## Components

### Auth Client (`lib/auth.ts`)

**Core Functions:**
```typescript
authClient.login(credentials)    // Authenticate user
authClient.signup(credentials)   // Create new account
authClient.logout()              // Clear auth state
authClient.isAuthenticated()     // Check if logged in
authClient.getCurrentUser()      // Fetch user info
authClient.getToken()            // Get JWT token
```

**Storage Management:**
- `setToken()` - Stores in localStorage + cookie (7-day expiry)
- `removeToken()` - Clears both storage mechanisms
- `getCookie()` / `setCookie()` - Cookie helpers

### Login Page (`app/(auth)/login/page.tsx`)

**Features:**
- Email/password form
- Loading states during submission
- Error message display
- Link to signup page
- Auto-redirect on success

**Validation:**
- Required fields
- Email format (regex)
- Backend error handling

### Signup Page (`app/(auth)/signup/page.tsx`)

**Features:**
- Email/password form
- Form validation (email format, password min 8 chars)
- Error display
- Link to login page
- Auto-redirect to dashboard on success

**Validation Rules:**
```typescript
// Email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Password: minimum 8 characters
```

### Auth Layout (`app/(auth)/layout.tsx`)

Server component that provides:
- Centered card layout
- App branding ("Todo App")
- Consistent styling for auth pages

### Protected Dashboard (`app/dashboard/page.tsx`)

**Features:**
- Auth check on mount
- User info display
- Navigation with logout button
- Placeholder for todo features

**Auth Flow:**
1. Check if token exists
2. Fetch current user from backend
3. Redirect to login if invalid
4. Display dashboard if valid

### Logout Button (`components/LogoutButton.tsx`)

Reusable component with:
- Three variants: primary, secondary, danger
- Click handler that clears auth and redirects
- Tailwind styling

**Usage:**
```tsx
<LogoutButton variant="secondary" />
```

### Landing Page (`app/page.tsx`)

**Features:**
- Auto-redirect if authenticated
- Feature showcase
- CTA buttons (Get Started, Sign In)
- Responsive design

### Middleware (`middleware.ts`)

**Route Protection:**
- Protected routes: `/dashboard/*`
- Public routes: `/login`, `/signup`

**Logic:**
1. Check for `auth_token` cookie
2. Redirect to login if accessing protected route without token
3. Redirect to dashboard if accessing public route with token

**Configuration:**
```typescript
matcher: [
  '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
]
```

## Backend API Integration

### Expected Endpoints

**POST `/api/v1/auth/signup`**
```json
// Request
{
  "email": "user@example.com",
  "password": "password123"
}

// Response
{
  "access_token": "jwt-token-here",
  "user": {
    "id": "user-id",
    "email": "user@example.com"
  }
}
```

**POST `/api/v1/auth/login`**
```json
// Request
{
  "email": "user@example.com",
  "password": "password123"
}

// Response
{
  "access_token": "jwt-token-here",
  "user": {
    "id": "user-id",
    "email": "user@example.com"
  }
}
```

**GET `/api/v1/auth/me`**
```
Headers: Authorization: Bearer <token>

// Response
{
  "id": "user-id",
  "email": "user@example.com"
}
```

## Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=Todo App
```

## Usage

### Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000`

### Authentication Flow

1. **New User:**
   - Visit `/signup`
   - Enter email and password (min 8 chars)
   - Submit form → token stored → redirect to `/dashboard`

2. **Returning User:**
   - Visit `/login`
   - Enter credentials
   - Submit → token stored → redirect to `/dashboard`

3. **Logout:**
   - Click logout button in dashboard
   - Token cleared → redirect to `/login`

### Protected Routes

Any route under `/dashboard/*` requires authentication:
- Middleware checks for token
- Redirects to `/login` if missing
- Preserves redirect URL in query params

## Security Considerations

**Current Implementation:**
- Tokens stored in localStorage (vulnerable to XSS)
- Cookies set with `SameSite=Lax` (CSRF protection)
- HTTPS recommended in production
- Token expiry: 7 days

**Production Recommendations:**
1. Use `httpOnly` cookies for tokens (requires backend changes)
2. Implement token refresh mechanism
3. Add CSRF tokens for state-changing operations
4. Enable HTTPS/TLS
5. Implement rate limiting on auth endpoints

## Performance Optimizations

1. **Server Components First**
   - Auth layout is server component
   - Only interactive pages are client components

2. **Minimal Re-renders**
   - No global auth context (reduces re-render cascade)
   - Local state management in forms

3. **Middleware Efficiency**
   - Cookie-based auth check (fast)
   - Early redirect before page load

## Styling

**Tailwind CSS Patterns:**

```tsx
// Form inputs
className="rounded-md border-0 px-3 py-2 ring-1 ring-gray-300
           focus:ring-2 focus:ring-blue-600"

// Primary button
className="bg-blue-600 hover:bg-blue-700 text-white
           rounded-md px-4 py-2"

// Error message
className="rounded-md bg-red-50 p-4"
<h3 className="text-sm font-medium text-red-800">{error}</h3>
```

## Testing Checklist

- [ ] Signup with valid credentials
- [ ] Signup validation (email format, password length)
- [ ] Signup error handling (duplicate email)
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Protected route access (not authenticated)
- [ ] Protected route access (authenticated)
- [ ] Logout functionality
- [ ] Token persistence (page refresh)
- [ ] Auto-redirect on landing page
- [ ] Mobile responsive design

## Troubleshooting

**Issue: Token not persisting**
- Check browser localStorage and cookies
- Verify `NEXT_PUBLIC_BACKEND_URL` is set correctly
- Check browser console for errors

**Issue: Middleware redirecting incorrectly**
- Verify cookie is being set in `auth.ts`
- Check middleware matcher configuration
- Ensure cookie name matches (`auth_token`)

**Issue: CORS errors**
- Backend must allow frontend origin
- Check backend CORS configuration
- Verify credentials are included in requests

## Next Steps

1. **Backend Implementation**
   - Create FastAPI auth endpoints
   - Implement JWT token generation
   - Add password hashing (bcrypt)

2. **Enhanced Features**
   - Token refresh mechanism
   - Password reset flow
   - Email verification
   - Remember me checkbox
   - Session management

3. **Testing**
   - Unit tests for auth client
   - Integration tests for auth flow
   - E2E tests with Playwright/Cypress

## Related Files

- Backend auth implementation: `../backend/app/api/v1/auth.py` (to be created)
- Database user model: `../backend/app/models/user.py` (to be created)
- Agent memory: `../.claude/agent-memory/nextjs-frontend-specialist/MEMORY.md`
