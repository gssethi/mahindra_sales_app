# PowerShell Script to Add PHP to PATH
# Run this script to add C:\php to your User PATH

Write-Host "Adding PHP to User PATH..." -ForegroundColor Yellow

$phpPath = "C:\php"
$currentPath = [Environment]::GetEnvironmentVariable("Path", "User")

if ($null -eq $currentPath) {
    $currentPath = ""
}

if ($currentPath -notlike "*$phpPath*") {
    if ($currentPath) {
        $newPath = "$currentPath;$phpPath"
    } else {
        $newPath = $phpPath
    }
    [Environment]::SetEnvironmentVariable("Path", $newPath, [EnvironmentVariableTarget]::User)
    Write-Host "✓ PHP added to User PATH successfully!" -ForegroundColor Green
} else {
    Write-Host "✓ PHP already in User PATH" -ForegroundColor Green
}

Write-Host ""
Write-Host "⚠️  IMPORTANT: Please close and reopen PowerShell/Command Prompt for changes to take effect." -ForegroundColor Cyan
Write-Host ""
Write-Host "Then test with: php -v" -ForegroundColor Cyan
Write-Host ""
Write-Host "Or use full path for now: C:\php\php.exe -v" -ForegroundColor Yellow

