# PowerShell Script to Add PHP to PATH
# Run this as Administrator: Right-click → "Run with PowerShell" as Administrator

Write-Host "Adding PHP to System PATH..." -ForegroundColor Yellow

# Add PHP to System PATH
$phpPath = "C:\php"
$currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")

if ($currentPath -notlike "*$phpPath*") {
    [Environment]::SetEnvironmentVariable("Path", "$currentPath;$phpPath", "Machine")
    Write-Host "✓ PHP added to PATH successfully!" -ForegroundColor Green
} else {
    Write-Host "✓ PHP already in PATH" -ForegroundColor Green
}

Write-Host ""
Write-Host "Please close and reopen PowerShell/Command Prompt for changes to take effect." -ForegroundColor Cyan
Write-Host ""
Write-Host "Then test with: php -v" -ForegroundColor Cyan

