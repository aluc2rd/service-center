#!/usr/bin/env bash
# Запуск всего стека из Git Bash: демо-БД + API + frontend (в фоновом режиме).
#   ./scripts/start-all.sh
# Остановка: ./scripts/stop-all.sh
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$(pwd)"
FRONTEND="$ROOT/../frontend"
LOGS="$ROOT/.localdb"
mkdir -p "$LOGS"

echo "[1/3] Демо-БД (порт 55432)..."
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts/local-db.ps1" -Action start

find_php() {
    if command -v php >/dev/null 2>&1; then command -v php; return 0; fi
    for candidate in /c/php/php.exe /c/xampp/php/php.exe /c/laragon/bin/php/*/php.exe; do
        if [ -x "$candidate" ]; then echo "$candidate"; return 0; fi
    done
    return 1
}
PHP_BIN="${PHP_BIN:-$(find_php || true)}"

if [ -z "${PHP_BIN}" ]; then
    echo "Не найден php.exe. Задайте PHP_BIN=/c/php/php.exe" >&2
    exit 1
fi

echo "[2/3] API на http://127.0.0.1:8000 ..."
nohup "$PHP_BIN" artisan serve --host=127.0.0.1 --port=8000 > "$LOGS/api.log" 2>&1 &
echo $! > "$LOGS/api.pid"

echo "[3/3] Frontend на http://localhost:5173 ..."
cd "$FRONTEND"
nohup npm run dev > "$LOGS/frontend.log" 2>&1 &
echo $! > "$LOGS/frontend.pid"

echo
echo "  API:      http://127.0.0.1:8000/api/health"
echo "  Frontend: http://localhost:5173"
echo "  Логи:     backend/.localdb/api.log, backend/.localdb/frontend.log"
echo "  Остановка: ./scripts/stop-all.sh"
