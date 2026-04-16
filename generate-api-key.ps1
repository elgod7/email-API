# Email API - Generate Secure API Key
# Usage: .\generate-api-key.ps1
# This script generates a cryptographically secure API key for your Email API service

param(
    [int]$Length = 32,  # Key length in bytes (default 32 = 256 bits)
    [switch]$Hex,       # Output as hex instead of base64
    [switch]$CopyToEnv  # Automatically update .env file
)

Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "Email API - Secure API Key Generator" -ForegroundColor Cyan
Write-Host "=" * 70
Write-Host ""

# Generate random bytes
$bytes = New-Object byte[] $Length
$rng = [System.Security.Cryptography.RNGCryptoServiceProvider]::new()
$rng.GetBytes($bytes)
$rng.Dispose()

# Format key based on preference
if ($Hex) {
    $apiKey = -join ($bytes | ForEach-Object { "{0:X2}" -f $_ })
    $formatType = "HEX"
} else {
    $apiKey = [Convert]::ToBase64String($bytes)
    $formatType = "Base64"
}

Write-Host "✓ Generated API Key" -ForegroundColor Green
Write-Host "  Format: $formatType" -ForegroundColor Gray
Write-Host "  Length: $Length bytes" -ForegroundColor Gray
Write-Host ""
Write-Host "Your API Key:" -ForegroundColor Yellow
Write-Host ""
Write-Host $apiKey -ForegroundColor White -BackgroundColor DarkGray
Write-Host ""

# Copy to clipboard
$apiKey | Set-Clipboard
Write-Host "✓ Copied to clipboard!" -ForegroundColor Green
Write-Host ""

# Option to update .env file
if ($CopyToEnv) {
    $envPath = Join-Path (Get-Location) ".env"
    
    if (Test-Path $envPath) {
        Write-Host "Updating .env file..." -ForegroundColor Yellow
        
        # Read current .env content
        $envContent = Get-Content $envPath -Raw
        
        # Check if API_KEY exists
        if ($envContent -match "^API_KEY\s*=") {
            # Replace existing API_KEY
            $envContent = $envContent -replace "(?m)^API_KEY\s*=.*", "API_KEY=$apiKey"
            Write-Host "✓ Updated existing API_KEY in .env" -ForegroundColor Green
        } else {
            # Append new API_KEY
            if ($envContent -and -not $envContent.EndsWith("`n")) {
                $envContent += "`n"
            }
            $envContent += "API_KEY=$apiKey"
            Write-Host "✓ Added API_KEY to .env" -ForegroundColor Green
        }
        
        # Write back to file
        Set-Content -Path $envPath -Value $envContent -NoNewline
        Write-Host ""
    } else {
        Write-Host "✗ .env file not found at: $envPath" -ForegroundColor Red
    }
} else {
    Write-Host "To add this key to .env:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Option 1: Run with -CopyToEnv flag:" -ForegroundColor Gray
    Write-Host "  .\generate-api-key.ps1 -CopyToEnv" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Option 2: Manually edit .env and add:" -ForegroundColor Gray
    Write-Host "  API_KEY=$apiKey" -ForegroundColor Gray
    Write-Host ""
}

Write-Host "=" * 70
Write-Host "✓ API Key generation complete!" -ForegroundColor Green
Write-Host "=" * 70
Write-Host ""

# Usage examples
Write-Host "Usage Examples:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Test the API with curl:" -ForegroundColor Yellow
Write-Host "   curl -H `"X-API-Key: $apiKey`" http://localhost:3000/health" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Test with PowerShell:" -ForegroundColor Yellow
Write-Host "   `$headers = @{ 'X-API-Key' = '$apiKey' }" -ForegroundColor Gray
Write-Host "   Invoke-WebRequest -Uri http://localhost:3000/health -Headers `$headers" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Use in your AI agent:" -ForegroundColor Yellow
Write-Host "   # Python" -ForegroundColor Gray
Write-Host "   headers = {'X-API-Key': '$apiKey'}" -ForegroundColor Gray
Write-Host "   response = requests.get('http://localhost:3000/api/emails/inbox', headers=headers)" -ForegroundColor Gray
Write-Host ""
