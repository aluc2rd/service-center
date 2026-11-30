@echo off
rem Start API: scripts\serve.cmd [--port=8000] [other artisan serve options]
rem Finds php.exe automatically (PATH, C:\php, Laragon, XAMPP).
setlocal enabledelayedexpansion

set "PHP_BIN="
for %%P in (php.exe) do if not defined PHP_BIN if exist "%%~$PATH:P" set "PHP_BIN=%%~$PATH:P"
if not defined PHP_BIN if exist "C:\php\php.exe" set "PHP_BIN=C:\php\php.exe"
if not defined PHP_BIN if exist "C:\xampp\php\php.exe" set "PHP_BIN=C:\xampp\php\php.exe"
if not defined PHP_BIN for /d %%D in ("C:\laragon\bin\php\php-*") do if not defined PHP_BIN if exist "%%~D\php.exe" set "PHP_BIN=%%~D\php.exe"

if not defined PHP_BIN (
    echo php.exe not found. Set PHP_BIN, for example: set PHP_BIN=C:\php\php.exe
    exit /b 1
)

if "%~1"=="" (
    "%PHP_BIN%" "%~dp0..\artisan" serve --host=127.0.0.1 --port=8000
) else (
    "%PHP_BIN%" "%~dp0..\artisan" serve %*
)
