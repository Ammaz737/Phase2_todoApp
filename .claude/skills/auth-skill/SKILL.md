---
name: auth-skill
description: Implement secure authentication system including signup, signin, password hashing, JWT tokens and better-auth integration.
---

# Authentication System Skill

## Instructions

1. **Core Features**
   - User signup with validation  
   - User signin with credential check  
   - Secure password hashing  
   - JWT based authentication  
   - Session management  
   - Better-auth integration

2. **Security Requirements**
   - Use bcrypt/argon2 for hashing  
   - Never store plain passwords  
   - JWT with expiry & refresh flow  
   - HTTP-only cookies  
   - Input sanitization  
   - Rate limiting on auth routes

3. **API Structure**

```javascript
POST /auth/signup
POST /auth/signin
POST /auth/refresh
GET  /auth/me
POST /auth/logout
```

4. **Signup Flow**
- Validate email & password  
- Hash password  
- Save user in DB  
- Generate JWT  
- Return safe user object  

5. **Signin Flow**
- Verify credentials  
- Compare hashed password  
- Generate access token  
- Set secure cookie  
- Return session data  

6. **JWT Strategy**
- Short lived access token  
- Refresh token rotation  
- Middleware verification  
- Role based claims  

## Best Practices

- Minimum password length 8+  
- Email verification flow  
- Proper error messages  
- Don’t expose sensitive fields  
- Use environment secrets  
- CSRF protection  

  

## Integration Notes
- Compatible with Next.js / MERN  
- Works with better-auth  
- Supports OAuth providers  
- Extensible for RBAC  
