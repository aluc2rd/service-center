@echo off
rem Full check: API smoke tests + static conformance check.
rem   scripts\test.cmd [http://127.0.0.1:8000]
setlocal

set "BASE=%~1"
if "%BASE%"=="" set "BASE=http://127.0.0.1:8000"

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0smoke-test.ps1" -BaseUrl "%BASE%"
if errorlevel 1 (
    echo.
    echo Smoke tests failed.
    exit /b 1
)

echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0conformance-check.ps1"
