@echo off
rem Local demo database helper (cmd / PowerShell / Git Bash):
rem   scripts\db.cmd init ^| start ^| stop ^| status ^| reset
rem Runs PowerShell with ExecutionPolicy Bypass.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0local-db.ps1" %*
