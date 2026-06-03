Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  KGT Smart Learner — Database Connection Diagnostic" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""

# Check if apps/api/.env exists
$envPath = "apps/api/.env"
if (-Not (Test-Path $envPath)) {
    Write-Host "❌ Error: apps/api/.env file is missing!" -ForegroundColor Red
    Write-Host "Please make sure you have created the .env file." -ForegroundColor Yellow
    Exit 1
}

# Run the node diagnostic script
node apps/api/test-connection.js
