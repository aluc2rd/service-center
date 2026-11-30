#!/usr/bin/env bash
# Остановка стека, запущенного через ./scripts/start-all.sh
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$(pwd)"
LOGS="$ROOT/.localdb"

stop_by_pidfile() {
    local file="$1"
    local name="$2"
    if [ -f "$file" ]; then
        local pid
        pid="$(cat "$file")"
        if kill -0 "$pid" 2>/dev/null; then
            kill "$pid" 2>/dev/null || true
            echo "остановлен $name (pid $pid)"
        fi
        rm -f "$file"
    fi
}

stop_by_pidfile "$LOGS/frontend.pid" "frontend"
stop_by_pidfile "$LOGS/api.pid" "API"

powershell -NoProfile -ExecutionPolicy Bypass -File "scripts/local-db.ps1" -Action stop
