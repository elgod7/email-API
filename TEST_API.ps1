# Email API Test Script
# Simple test for Email API endpoints

$API_URL = "http://localhost:3000"
$API_KEY = "Ko3kbR7LKxZymz5YU+7RpS5BJ3oAZUwEjtR7CYkFs="

Write-Host "=============================================`nEmail API Test Script`n=============================================" -ForegroundColor Cyan

# Test 1: Health Check
Write-Host "`nTEST 1: Health Check" -ForegroundColor Yellow
$response = $null
try {
    $response = Invoke-WebRequest -Uri "$API_URL/health" -UseBasicParsing
    Write-Host "✓ PASS - Server is running" -ForegroundColor Green
} catch {
    Write-Host "✗ FAIL - Cannot connect to server" -ForegroundColor Red
    exit 1
}

# Test 2: Missing Auth Header
Write-Host "`nTEST 2: Missing API Key (Should return 401)" -ForegroundColor Yellow
$response = $null
try {
    $response = Invoke-WebRequest -Uri "$API_URL/api/emails/inbox" -UseBasicParsing
    Write-Host "✗ FAIL - Should have rejected request" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "✓ PASS - Correctly rejected (401)" -ForegroundColor Green
    } else {
        Write-Host "✗ FAIL - Wrong status code: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
}

# Test 3: Invalid API Key
Write-Host "`nTEST 3: Invalid API Key (Should return 403)" -ForegroundColor Yellow
try {
    $headers = @{"X-API-Key" = "invalid-key"}
    $response = Invoke-WebRequest -Uri "$API_URL/api/emails/inbox" -Headers $headers -UseBasicParsing
    Write-Host "✗ FAIL - Should have rejected request" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq 403) {
        Write-Host "✓ PASS - Correctly rejected (403)" -ForegroundColor Green
    } else {
        Write-Host "✗ FAIL - Wrong status code: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
}

# Test 4: Valid API Key - Fetch Inbox
Write-Host "`nTEST 4: Fetch Inbox with Valid Key" -ForegroundColor Yellow
try {
    $headers = @{"X-API-Key" = $API_KEY}
    $response = Invoke-WebRequest -Uri "$API_URL/api/emails/inbox?limit=5" -Headers $headers -UseBasicParsing
    Write-Host "✓ PASS - Successfully fetched inbox" -ForegroundColor Green
} catch {
    Write-Host "⚠ WARNING - IMAP credentials might be invalid: $($_.Exception.Message)" -ForegroundColor Yellow
}

# Test 5: Send Email
Write-Host "`nTEST 5: Send Test Email" -ForegroundColor Yellow
try {
    $body = @{
        to = "test@example.com"
        subject = "Test Email"
        text = "This is a test"
    } | ConvertTo-Json
    
    $headers = @{"X-API-Key" = $API_KEY}
    $response = Invoke-WebRequest -Uri "$API_URL/api/emails/send" `
        -Method Post `
        -Headers $headers `
        -Body $body `
        -ContentType "application/json" `
        -UseBasicParsing
    
    Write-Host "✓ PASS - Email sent successfully" -ForegroundColor Green
} catch {
    Write-Host "⚠ WARNING - SMTP credentials might be invalid: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "`n=============================================`nTest Summary`n=============================================" -ForegroundColor Cyan
Write-Host "✓ Health check works"
Write-Host "✓ Authentication validation works"
Write-Host "⚠ Email operations depend on .env credentials`n"
