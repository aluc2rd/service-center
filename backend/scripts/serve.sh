#!/usr/bin/env bash
# Запуск API из Git Bash / WSL:
#   ./scripts/serve.sh                 # http://127.0.0.1:8000
#   ./scripts/serve.sh --port=8080
set -euo pipefail

cd "$(dirname "$0")/.."

find_php() {
    if command -v php >/dev/null 2>&1; then
        command -v php
        return 0
    fi
    for candidate in /c/php/php.exe /c/xampp/php/php.exe /c/laragon/bin/php/*/php.exe; do
        if [ -x "$candidate" ]; then
            echo "$candidate"
            return 0
        fi
    done
    return 1
}

PHP_BIN="${PHP_BIN:-$(find_php || true)}"

if [ -z "${PHP_BIN}" ]; then
    echo "Не найден php.exe. Задайте путь: export PHP_BIN=/c/php/php.exe" >&2
    exit 1
fi

if [ "$#" -eq 0 ]; then
    exec "$PHP_BIN" artisan serve --host=127.0.0.1 --port=8000
fi

exec "$PHP_BIN" artisan serve "$@"
