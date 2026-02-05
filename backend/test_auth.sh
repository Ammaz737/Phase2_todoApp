#!/bin/bash
# Quick test script for authentication endpoints
# Usage: ./test_auth.sh

BASE_URL="http://localhost:8000/api/v1"

echo "========================================="
echo "Testing Authentication Endpoints"
echo "========================================="
echo ""

# Test 1: Signup
echo "1. Testing Signup..."
SIGNUP_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "SecurePass123!",
    "name": "Test User"
  }')

echo "Response: $SIGNUP_RESPONSE"
echo ""

# Extract token from response (requires jq)
if command -v jq &> /dev/null; then
  TOKEN=$(echo $SIGNUP_RESPONSE | jq -r '.access_token')
  echo "Token extracted: ${TOKEN:0:50}..."
else
  echo "Note: Install 'jq' to automatically extract token"
  echo "Manually copy the access_token from the response above"
  read -p "Enter access_token: " TOKEN
fi
echo ""

# Test 2: Get current user
echo "2. Testing Get Current User (with token)..."
curl -s -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 3: Login
echo "3. Testing Login..."
curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "SecurePass123!"
  }' | jq '.'
echo ""

# Test 4: Wrong password
echo "4. Testing Login with Wrong Password (should fail)..."
curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "WrongPassword"
  }' | jq '.'
echo ""

# Test 5: Duplicate signup
echo "5. Testing Duplicate Signup (should fail)..."
curl -s -X POST "$BASE_URL/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "SecurePass123!",
    "name": "Test User"
  }' | jq '.'
echo ""

echo "========================================="
echo "Testing Complete!"
echo "========================================="
