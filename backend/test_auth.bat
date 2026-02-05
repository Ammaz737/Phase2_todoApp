@echo off
REM Quick test script for authentication endpoints
REM Usage: test_auth.bat

set BASE_URL=http://localhost:8000/api/v1

echo =========================================
echo Testing Authentication Endpoints
echo =========================================
echo.

REM Test 1: Signup
echo 1. Testing Signup...
curl -X POST "%BASE_URL%/auth/signup" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"testuser@example.com\",\"password\":\"SecurePass123!\",\"name\":\"Test User\"}"
echo.
echo.

echo IMPORTANT: Copy the access_token from the response above
set /p TOKEN="Enter access_token: "
echo.

REM Test 2: Get current user
echo 2. Testing Get Current User (with token)...
curl -X GET "%BASE_URL%/auth/me" ^
  -H "Authorization: Bearer %TOKEN%"
echo.
echo.

REM Test 3: Login
echo 3. Testing Login...
curl -X POST "%BASE_URL%/auth/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"testuser@example.com\",\"password\":\"SecurePass123!\"}"
echo.
echo.

REM Test 4: Wrong password
echo 4. Testing Login with Wrong Password (should fail)...
curl -X POST "%BASE_URL%/auth/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"testuser@example.com\",\"password\":\"WrongPassword\"}"
echo.
echo.

REM Test 5: Duplicate signup
echo 5. Testing Duplicate Signup (should fail)...
curl -X POST "%BASE_URL%/auth/signup" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"testuser@example.com\",\"password\":\"SecurePass123!\",\"name\":\"Test User\"}"
echo.
echo.

echo =========================================
echo Testing Complete!
echo =========================================
pause
