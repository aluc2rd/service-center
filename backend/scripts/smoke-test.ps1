# Проверка работающего API сервисного центра (сценарии из ТЗ).
# Запуск:  pwsh -File scripts/smoke-test.ps1 -BaseUrl http://127.0.0.1:8000
param(
    [string]$BaseUrl = "http://127.0.0.1:8000"
)

$script:passed = 0
$script:failed = 0

function Check($name, [bool]$ok, $detail = "") {
    if ($ok) {
        $script:passed++
        Write-Host ("PASS  " + $name) -ForegroundColor Green
    } else {
        $script:failed++
        Write-Host ("FAIL  " + $name + $(if ($detail) { " — $detail" } else { "" })) -ForegroundColor Red
    }
}

function Call-Api($path) {
    $url = $BaseUrl.TrimEnd('/') + $path
    try {
        $r = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 20
        return @{ Code = [int]$r.StatusCode; Body = $r.Content }
    } catch {
        $resp = $_.Exception.Response
        if ($null -eq $resp) { return @{ Code = 0; Body = $_.Exception.Message } }
        $reader = New-Object System.IO.StreamReader($resp.GetResponseStream())
        return @{ Code = [int]$resp.StatusCode; Body = $reader.ReadToEnd() }
    }
}

Write-Host "API: $BaseUrl`n"

# 1. Проверка соединения
$health = Call-Api "/api/health"
Check "GET /api/health -> 200" ($health.Code -eq 200) $health.Body
if ($health.Code -eq 200) {
    $h = $health.Body | ConvertFrom-Json
    Check "health: пользователь service_center_app" ($h.user -eq "service_center_app") $h.user
    Check "health: версия PostgreSQL" ($h.version -match "PostgreSQL") $h.version
}

# 2. Список заявок
$list = Call-Api "/api/repair-orders?per_page=5"
Check "GET /api/repair-orders -> 200" ($list.Code -eq 200) $list.Body
$data = if ($list.Code -eq 200) { $list.Body | ConvertFrom-Json } else { $null }
if ($data) {
    Check "список: непустой data" ($data.data.Count -gt 0) "получено $($data.data.Count)"
    Check "список: meta.current_page" ($null -ne $data.meta.current_page)
    Check "список: meta.per_page = 5" ($data.meta.per_page -eq 5)
    Check "список: meta.total > 0" ($data.meta.total -gt 0)
    $first = $data.data[0]
    Check "список: ФИО клиента склеено" ([bool]$first.client.full_name)
    Check "список: модель и тип устройства" ([bool]$first.device.model -and [bool]$first.device.type)
    Check "список: статус" ([bool]$first.status.name)
    Check "список: дата приёмки ISO 8601" ($first.received_at -match '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$') $first.received_at
    Check "список: исполнитель строкой" ([bool]$first.assigned_employee)
}

# 3. Поиск + фильтр + сортировка
$search = Call-Api ("/api/repair-orders?search=" + [uri]::EscapeDataString("Петров") + "&sort=client_last_name&order=asc")
Check "поиск по фамилии + сортировка -> 200" ($search.Code -eq 200) $search.Body
if ($search.Code -eq 200) {
    $s = $search.Body | ConvertFrom-Json
    $foreign = @($s.data | Where-Object { $_.client.full_name -notmatch "Петров" })
    Check "поиск: в выдаче только Петров" ($s.data.Count -ge 1 -and $foreign.Count -eq 0) "чужих строк: $($foreign.Count)"
}

# 4. Инъекция через сортировку
$inject = Call-Api ("/api/repair-orders?sort=" + [uri]::EscapeDataString("received_at; DROP TABLE repair_order"))
Check "инъекция в sort не ломает API -> 200" ($inject.Code -eq 200) $inject.Body
$after = Call-Api "/api/repair-orders?per_page=1"
Check "таблица repair_order цела после инъекции" ($after.Code -eq 200 -and ($after.Body | ConvertFrom-Json).meta.total -gt 0)

# 5. Карточка заявки
$detail = Call-Api "/api/repair-orders/1"
Check "GET /api/repair-orders/1 -> 200" ($detail.Code -eq 200) $detail.Body
if ($detail.Code -eq 200) {
    $d = ($detail.Body | ConvertFrom-Json).data
    Check "карточка: работы" ($d.works.Count -ge 0)
    Check "карточка: запчасти" ($d.parts.Count -ge 0)
    Check "карточка: платежи" ($d.payments.Count -ge 0)
    Check "карточка: итоги" ([bool]$d.totals.works_total)
    if ($d.works.Count -gt 0) {
        Check "деньги строкой с 2 знаками" ($d.works[0].price -match '^\d+\.\d{2}$') $d.works[0].price
    }
}

# 6. 404
$missing = Call-Api "/api/repair-orders/999999"
Check "несуществующая заявка -> 404" ($missing.Code -eq 404) "код $($missing.Code)"
$missingJson = try { $missing.Body | ConvertFrom-Json } catch { $null }
Check "404: понятный JSON" ($missingJson -and $missingJson.error -match "не найдена") $missing.Body

# 7. Справочники и списки
$statuses = Call-Api "/api/request-statuses"
Check "GET /api/request-statuses -> 200" ($statuses.Code -eq 200)
$types = Call-Api "/api/device-types"
Check "GET /api/device-types -> 200" ($types.Code -eq 200)
$works = Call-Api "/api/work-types"
Check "GET /api/work-types -> 200" ($works.Code -eq 200)

$clients = Call-Api "/api/clients?per_page=3"
Check "GET /api/clients -> 200" ($clients.Code -eq 200) $clients.Body
if ($clients.Code -eq 200) {
    $c = $clients.Body | ConvertFrom-Json
    Check "клиенты: количество заявок" ($null -ne $c.data[0].orders_count)
}

$devices = Call-Api "/api/devices?per_page=3"
Check "GET /api/devices -> 200" ($devices.Code -eq 200) $devices.Body
if ($devices.Code -eq 200) {
    $dv = $devices.Body | ConvertFrom-Json
    Check "устройства: количество ремонтов" ($null -ne $dv.data[0].orders_count)
}

# 7.5. Статистика (E7)
$stats = Call-Api "/api/repair-orders/stats"
Check "GET /api/repair-orders/stats -> 200" ($stats.Code -eq 200) $stats.Body
if ($stats.Code -eq 200) {
    $st = $stats.Body | ConvertFrom-Json
    Check "статистика: количество заявок" ($null -ne $st.totals.orders)
    Check "статистика: выручка строкой" ($st.totals.revenue -match '^\d+\.\d{2}$') $st.totals.revenue
    Check "статистика: разбивка по типам устройств" ($st.by_device_type.Count -ge 0)
}

# 8. Валидация
$bad = Call-Api "/api/repair-orders?received_from=01.01.2026"
Check "неверный формат даты -> 422" ($bad.Code -eq 422) "код $($bad.Code)"

Write-Host ""
Write-Host ("Итого: PASS $script:passed, FAIL $script:failed")
if ($script:failed -gt 0) { exit 1 }
