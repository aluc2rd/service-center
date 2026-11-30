#!/usr/bin/env bash
# Запуск локальной демо-БД из Git Bash / WSL:
#   ./scripts/db.sh init | start | stop | status | reset
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v powershell >/dev/null 2>&1; then
    echo "Нужен Windows PowerShell (powershell.exe в PATH)." >&2
    echo "Из обычной консоли Windows используйте: scripts\\db.cmd start" >&2
    exit 1
fi

exec powershell -NoProfile -ExecutionPolicy Bypass -File "scripts/local-db.ps1" "$@"
