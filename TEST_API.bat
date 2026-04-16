@echo off
REM Email API Test Script for CMD
REM Usage: TEST_API.bat

setlocal enabledelayedexpansion

set API_URL=http://localhost:3000
set API_KEY=Ko3kbR7LKxZymz5YU+7RpS5BJ3oAZUwEjtR7CYkFs=

echo =============================================
echo Email API Test Script
echo =============================================
echo.

REM Test 1: Health Check
echo TEST 1: Health Check
curl -s %API_URL%/health
echo.
echo.

REM Test 2: Missing API Key (Should return 401)
echo TEST 2: Missing API Key - Should return 401
curl -s %API_URL%/api/emails/inbox
echo.
echo.

REM Test 3: Invalid API Key (Should return 403)
echo TEST 3: Invalid API Key - Should return 403
curl -s -H "X-API-Key: invalid-key" %API_URL%/api/emails/inbox
echo.
echo.

REM Test 4: Valid API Key - Fetch Inbox
echo TEST 4: Valid API Key - Fetch Inbox
curl -s -H "X-API-Key: %API_KEY%" %API_URL%/api/emails/inbox?limit=5
echo.
echo.

REM Test 5: Send Test Email
echo TEST 5: Send Test Email
curl -s -X POST %API_URL%/api/emails/send ^
  -H "X-API-Key: %API_KEY%" ^
  -H "Content-Type: application/json" ^
  -d "{\"to\":\"test@example.com\",\"subject\":\"Test Email\",\"text\":\"This is a test\"}"
echo.
echo.

echo =============================================
echo Tests Complete
echo =============================================
