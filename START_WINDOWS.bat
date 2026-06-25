@echo off
echo.
echo  ================================
echo    SHIELD LAN CHAT - Starting
echo  ================================
echo.

cd /d "%~dp0server"

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERROR] Node.js not found. Install from https://nodejs.org
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo  Installing dependencies...
    npm install
)

echo  Starting server...
echo.
node server.js

pause
