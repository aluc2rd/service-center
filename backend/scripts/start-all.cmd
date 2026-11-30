@echo off
rem Start everything for the demo: local PostgreSQL + Laravel API + React frontend.
rem Each service runs in its own window; close the window (or Ctrl+C) to stop it.
setlocal

set "SCRIPTS=%~dp0"
set "FRONTEND=%SCRIPTS%..\..\frontend"

echo [1/3] Local demo database (port 55432)...
powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPTS%local-db.ps1" -Action start
if errorlevel 1 (
    echo Database failed to start.
    pause
    exit /b 1
)

echo [2/3] Laravel API window...
start "Service Center API" /D "%SCRIPTS%." cmd /k serve.cmd

echo [3/3] React frontend window...
start "Service Center Frontend" /D "%FRONTEND%" cmd /k "npm run dev"

echo.
echo   API:      http://127.0.0.1:8000/api/health
echo   Frontend: http://localhost:5173
echo.
echo Both services start in separate windows. Keep them open while working.
