# Script to create .env file for API

$envContent = @"
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=mahindra_sales
JWT_SECRET=local-dev-secret-key-min-32-characters-change-this-in-production
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:8000
"@

$envFile = "api\.env"

if (-not (Test-Path "api")) {
    Write-Host "Error: api folder not found!" -ForegroundColor Red
    exit 1
}

$envContent | Out-File -FilePath $envFile -Encoding utf8 -NoNewline

Write-Host "✓ Created api\.env file" -ForegroundColor Green
Write-Host ""
Write-Host "Please update the .env file with your MySQL credentials:" -ForegroundColor Yellow
Write-Host "  - DB_PASSWORD: Your MySQL password (leave empty if no password)" -ForegroundColor Cyan
Write-Host "  - DB_NAME: Your database name" -ForegroundColor Cyan
Write-Host ""

