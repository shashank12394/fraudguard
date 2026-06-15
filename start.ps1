Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  FraudGuard - AI-Powered Scam Protection" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$serverPath = Join-Path $PSScriptRoot "backend" "server.js"

Write-Host "Starting FraudGuard server..." -ForegroundColor Yellow
$job = Start-Job -ScriptBlock { node $using:serverPath }
Start-Sleep -Seconds 4

Write-Host "Opening FraudGuard in your browser..." -ForegroundColor Green
Start-Process "http://localhost:5000"

Write-Host ""
Write-Host "FraudGuard is running at http://localhost:5000" -ForegroundColor Green
Write-Host "Press any key to stop the server..." -ForegroundColor Yellow
Write-Host ""

$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
Stop-Job $job -ErrorAction SilentlyContinue
Remove-Job $job -ErrorAction SilentlyContinue
