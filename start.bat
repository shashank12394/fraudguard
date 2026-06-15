@echo off
title FraudGuard - AI Scam Protection
echo ============================================
echo   FraudGuard - AI-Powered Scam Protection
echo ============================================
echo.
cd /d "%~dp0backend"
echo Installing dependencies if needed...
call npm install --silent 2>nul
echo.
echo Starting FraudGuard server...
start /B node server.js
timeout /t 4 /nobreak >nul
echo Opening FraudGuard in your browser...
start http://localhost:5000
echo.
echo ============================================
echo   FraudGuard is running at http://localhost:5000
echo   Press any key to stop the server.
echo ============================================
echo.
pause >nul
taskkill /f /im node.exe >nul 2>&1
echo Server stopped.
