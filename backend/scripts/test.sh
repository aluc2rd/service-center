#!/usr/bin/env bash
# Полная проверка: сценарии API + статическая проверка соответствия ТЗ.
#   ./scripts/test.sh [http://127.0.0.1:8000]
set -euo pipefail

cd "$(dirname "$0")/.."

BASE="${1:-http://127.0.0.1:8000}"

powershell -NoProfile -ExecutionPolicy Bypass -File "scripts/smoke-test.ps1" -BaseUrl "$BASE"
echo
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts/conformance-check.ps1"
