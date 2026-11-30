# Статическая проверка соответствия backend требованиям ТЗ (ЛР №3).
# Запуск:  powershell -File scripts/conformance-check.ps1
$root = Split-Path -Parent $PSScriptRoot
$script:passed = 0
$script:failed = 0

function Check($name, [bool]$ok, $detail = "") {
    if ($ok) { $script:passed++; Write-Host ("PASS  " + $name) -ForegroundColor Green }
    else { $script:failed++; Write-Host ("FAIL  " + $name + $(if ($detail) { " — $detail" } else { "" })) -ForegroundColor Red }
}

function HasFile($relative) { Test-Path (Join-Path $root $relative) }
function Content($relative) {
    $path = Join-Path $root $relative
    if (-not (Test-Path $path)) { return "" }
    # Читаем как UTF-8 явно: файлы проекта без BOM.
    return [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
}
function AppFiles { Get-ChildItem (Join-Path $root "app") -Recurse -Filter *.php }
function SqlText {
    (AppFiles | ForEach-Object { Get-Content $_.FullName -Raw }) -join "`n"
}

Write-Host "Проверка соответствия ТЗ`n"

# --- 1. Структура ---------------------------------------------------------
$required = @(
    "app/Http/Controllers/RepairOrderController.php",
    "app/Http/Controllers/ClientController.php",
    "app/Http/Controllers/DeviceController.php",
    "app/Http/Controllers/RequestStatusController.php",
    "app/Http/Controllers/WorkTypeController.php",
    "app/Http/Requests/RepairOrderFilterRequest.php",
    "app/Repositories/RepairOrderRepository.php",
    "app/Repositories/ClientRepository.php",
    "app/Repositories/DeviceRepository.php",
    "app/Repositories/RequestStatusRepository.php",
    "app/Repositories/WorkTypeRepository.php",
    "app/Services/RepairOrderService.php",
    "app/Exceptions/Handler.php",
    "config/database.php",
    "routes/api.php",
    "sql/roles.sql",
    ".env.example",
    "composer.json",
    "README.md"
)
$missing = @($required | Where-Object { -not (HasFile $_) })
Check "структура из ТЗ: все обязательные файлы на месте" ($missing.Count -eq 0) ($missing -join ", ")

# --- 2. Eloquent не используется -----------------------------------------
$eloquent = AppFiles | Select-String -Pattern "extends\s+Model|use\s+Illuminate\\\\Database\\\\Eloquent|Eloquent\\\\Model|::where\("
Check "Eloquent не используется" (-not $eloquent)

# --- 3. SELECT * отсутствует ---------------------------------------------
# Сканируем только код проекта: vendor/, storage/ и public/ не проверяем.
$scanDirs = @("app", "config", "routes", "bootstrap", "database") |
    ForEach-Object { Join-Path $root $_ } |
    Where-Object { Test-Path $_ }
$star = Get-ChildItem $scanDirs -Recurse -Include *.php -File -ErrorAction SilentlyContinue |
    Select-String -Pattern 'SELECT\s+\*\s+FROM' -CaseSensitive:$false
Check "нет SELECT *" (-not $star) ($star | Select-Object -First 1 | ForEach-Object { $_.Line.Trim() })

# --- 4. SQL только в репозиториях ----------------------------------------
$outside = Get-ChildItem (Join-Path $root "app\Http"), (Join-Path $root "app\Services") -Recurse -Filter *.php |
    Select-String -Pattern "DB::(select|selectOne|table|statement|raw)"
Check "SQL отсутствует в контроллерах и сервисах" (-not $outside) ($outside | ForEach-Object { $_.Filename })

# --- 5. В репозиториях нет объектов запроса (только значения) ------------
$requestInRepo = Get-ChildItem (Join-Path $root "app\Repositories") -Filter *.php |
    Select-String -Pattern '\$request'
Check "репозитории не работают с Request" (-not $requestInRepo)

# --- 6. Параметризация: нет подстановки переменных в SQL -----------------
$templates = Get-ChildItem (Join-Path $root "app\Repositories") -Filter *.php | Select-String -Pattern '\{\$[a-zA-Z]+->'
Check "в SQL нет интерполяции объектов (->)" (-not $templates) ($templates | ForEach-Object { $_.Line.Trim() })

# --- 7. Белый список сортировки ------------------------------------------
$service = Content "app/Services/RepairOrderService.php"
Check "белый список SORTABLE объявлен" ($service -match 'SORTABLE\s*=')
Check "сортировка берётся только из карты" ($service -match 'self::SORTABLE\[\$sort\] \?\?')
Check "направление ограничено asc/desc" ($service -match 'in_array\(\$direction, \[''asc'', ''desc''\], true\)')

# --- 8. ILIKE с параметром, а не со строкой ------------------------------
$sql = SqlText
Check "ILIKE использует placeholder" ($sql -match "ILIKE \?")
Check "нет ILIKE с конкатенацией значений" (-not ($sql -match "ILIKE\s+'"))

# --- 9. Таймауты ---------------------------------------------------------
$dbConfig = Content "config/database.php"
Check "connect_timeout в конфиге" ($dbConfig -match "connect_timeout")
Check "statement_timeout в конфиге" ($dbConfig -match "statement_timeout")
Check "PDO::ATTR_EMULATE_PREPARES => false" ($dbConfig -match "ATTR_EMULATE_PREPARES => false")

# --- 10. Секреты ---------------------------------------------------------
$envExample = Content ".env.example"
Check ".env.example без пароля" ($envExample -match "(?m)^DB_PASSWORD=\s*$")
$gitignore = Content ".gitignore"
Check ".gitignore содержит .env" ($gitignore -match "(?m)^\.env$")
Check ".gitignore содержит /vendor" ($gitignore -match "/vendor")
Check ".gitignore содержит /node_modules" ($gitignore -match "/node_modules")

# --- 11. Роль только на чтение -------------------------------------------
$roles = Content "sql/roles.sql"
$tables = @("repair_order","client","device","device_model","device_type","request_status",
            "work_type","part","employee","performed_work","installed_part","payment")
$missingTables = @($tables | Where-Object { $roles -notmatch [regex]::Escape("public.$_") })
Check "roles.sql: SELECT на 12 таблиц" ($missingTables.Count -eq 0 -and $roles -match "GRANT SELECT ON") ($missingTables -join ", ")
Check "roles.sql: CONNECT и USAGE" (($roles -match "GRANT CONNECT ON DATABASE") -and ($roles -match "GRANT USAGE ON SCHEMA"))
Check "roles.sql: запрет INSERT/UPDATE/DELETE" ($roles -match "REVOKE INSERT, UPDATE, DELETE")
Check "roles.sql: запись запрещена правами (без read-only сессии)" ($roles -match "REVOKE INSERT, UPDATE, DELETE" -and $roles -notmatch "default_transaction_read_only = on")

# --- 12. Обработка ошибок БД --------------------------------------------
$handler = Content "app/Exceptions/Handler.php"
Check "Handler: сообщение о недоступности БД" ($handler -match "Нет связи с сервером баз данных")
Check "Handler: сообщение о неверном пароле" ($handler -match "Неверный пароль подключения к БД")
Check "Handler: без stack trace (json-ответ)" ($handler -match "response\(\)->json")
Check "APP_DEBUG=false в .env.example" ($envExample -match "APP_DEBUG=false")

# --- 13. Логирование SQL ------------------------------------------------
$provider = Content "app/Providers/AppServiceProvider.php"
Check "DB::listen пишет SQL, bindings, time" (($provider -match "DB::listen") -and ($provider -match "'bindings'") -and ($provider -match "'time'"))

# --- 14. Маршруты -------------------------------------------------------
$routes = Content "routes/api.php"
$endpoints = @("/health","/repair-orders","/clients","/devices","/device-types","/request-statuses","/work-types")
$missingRoutes = @($endpoints | Where-Object { $routes -notmatch [regex]::Escape($_) })
Check "все 7 эндпоинтов объявлены" ($missingRoutes.Count -eq 0) ($missingRoutes -join ", ")

# --- 15. Деньги не float ------------------------------------------------
$float = AppFiles | Select-String -Pattern "\(float\)|\(double\)|floatval|money_format"
Check "деньги не приводятся к float" (-not $float)

Write-Host ""
Write-Host ("Итого: PASS $script:passed, FAIL $script:failed")
if ($script:failed -gt 0) { exit 1 }
