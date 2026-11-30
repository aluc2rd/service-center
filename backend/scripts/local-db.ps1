# Локальная демо-БД для проверки API (отдельный кластер PostgreSQL в папке .localdb).
#
#   powershell -File scripts/local-db.ps1 -Action init     # создать и заполнить (один раз)
#   powershell -File scripts/local-db.ps1 -Action start    # запустить
#   powershell -File scripts/local-db.ps1 -Action stop     # остановить
#   powershell -File scripts/local-db.ps1 -Action status   # проверить
#   powershell -File scripts/local-db.ps1 -Action reset    # пересоздать с нуля
#
# Порт 55432 выбран, чтобы не конфликтовать с основной установкой PostgreSQL (5432).
param(
    [ValidateSet("init", "start", "stop", "status", "reset")]
    [string]$Action = "start",
    [int]$Port = 55432
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$dbDir = Join-Path $root ".localdb"
$dataDir = Join-Path $dbDir "data"
$logFile = Join-Path $dbDir "postgres.log"

function Find-PgBin {
    $candidates = @(
        $env:PGBIN,
        "C:\Program Files\PostgreSQL\18\bin",
        "C:\Program Files\PostgreSQL\17\bin",
        "C:\Program Files\PostgreSQL\16\bin",
        "C:\Program Files\PostgreSQL\15\bin",
        "/usr/lib/postgresql/16/bin",
        "/usr/local/pgsql/bin"
    )
    foreach ($candidate in $candidates) {
        if ($candidate -and (Test-Path (Join-Path $candidate "initdb.exe"))) { return $candidate }
        if ($candidate -and (Test-Path (Join-Path $candidate "initdb"))) { return $candidate }
    }
    $cmd = Get-Command initdb -ErrorAction SilentlyContinue
    if ($cmd) { return Split-Path $cmd.Source -Parent }
    throw "PostgreSQL не найден. Укажите каталог bin в переменной окружения PGBIN."
}

$bin = Find-PgBin
$psql = Join-Path $bin "psql.exe"
$createdb = Join-Path $bin "createdb.exe"
$initdb = Join-Path $bin "initdb.exe"
$pgIsReady = Join-Path $bin "pg_isready.exe"
$postgres = Join-Path $bin "postgres.exe"
$pgCtl = Join-Path $bin "pg_ctl.exe"

function Test-Ready {
    & $pgIsReady -h 127.0.0.1 -p $Port -q 2>$null | Out-Null
    return ($LASTEXITCODE -eq 0)
}

function Wait-Ready {
    for ($i = 0; $i -lt 60; $i++) {
        if (Test-Ready) { return $true }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

function Start-Db {
    if (Test-Ready) {
        Write-Host "PostgreSQL уже работает на порту $Port"
        return
    }
    Write-Host "Запуск PostgreSQL на порту $Port ..."

    # Запуск через .NET Process: Start-Process падает, если в окружении есть
    # переменные, отличающиеся только регистром (NO_PROXY / no_proxy).
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $postgres
    $psi.Arguments = "-D `"$dataDir`" -p $Port -c listen_addresses=127.0.0.1 " +
        "-c logging_collector=on -c log_directory=logs -c log_filename=postgresql.log"
    $psi.UseShellExecute = $true
    $psi.WindowStyle = "Hidden"
    [System.Diagnostics.Process]::Start($psi) | Out-Null

    if (-not (Wait-Ready)) { throw "PostgreSQL не запустился. Смотрите $logFile" }
    Write-Host "PostgreSQL готов (порт $Port)"
}

function Stop-Db {
    if (-not (Test-Path (Join-Path $dataDir "postmaster.pid"))) {
        Write-Host "PostgreSQL не запущен"
        return
    }
    & $pgCtl -D "$dataDir" stop -m fast 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) {
        $pgPid = [int](Get-Content (Join-Path $dataDir "postmaster.pid") -First 1)
        Stop-Process -Id $pgPid -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Seconds 2
    Write-Host "PostgreSQL остановлен"
}

function Init-Db {
    if (Test-Path $dataDir) {
        throw "Каталог .localdb уже существует. Для пересоздания: -Action reset"
    }
    New-Item -ItemType Directory -Force -Path $dbDir | Out-Null
    Write-Host "Инициализация кластера ..."
    & $initdb -D "$dataDir" -U postgres --auth-local=trust --auth-host=trust --encoding=UTF8 --locale=C | Out-Null

    # postgres — без пароля (локально), роль приложения — по паролю.
    $hba = Join-Path $dataDir "pg_hba.conf"
    $lines = Get-Content $hba
    $result = @()
    $patched = $false
    foreach ($line in $lines) {
        if ($line -match '^\s*host\s+all\s+all\s+127\.0\.0\.1/32\s+trust') {
            $result += "host    all             postgres        127.0.0.1/32            trust"
            $result += "host    all             service_center_app 127.0.0.1/32         scram-sha-256"
            $result += "host    all             all             127.0.0.1/32            trust"
            $patched = $true
        } elseif ($line -match '^\s*host\s+all\s+all\s+::1/128\s+trust') {
            $result += "host    all             postgres        ::1/128                 trust"
            $result += "host    all             service_center_app ::1/128              scram-sha-256"
            $result += "host    all             all             ::1/128                 trust"
        } else {
            $result += $line
        }
    }
    if (-not $patched) { throw "Не удалось настроить pg_hba.conf" }
    Set-Content -Path $hba -Value $result -Encoding ascii

    Start-Db

    $env:PGCLIENTENCODING = "UTF8"
    Write-Host "Создание базы service_center ..."
    & $createdb -h 127.0.0.1 -p $Port -U postgres service_center
    & $psql -h 127.0.0.1 -p $Port -U postgres -d service_center -v ON_ERROR_STOP=1 -f (Join-Path $root "sql\demo.sql") | Out-Null
    & $psql -h 127.0.0.1 -p $Port -U postgres -d service_center -v ON_ERROR_STOP=1 -f (Join-Path $root "sql\roles.sql") | Out-Null
    & $psql -h 127.0.0.1 -p $Port -U postgres -d service_center -c "ALTER ROLE service_center_app PASSWORD 'CHANGE_ME';" | Out-Null

    Write-Host "Готово: БД service_center, роль service_center_app, пароль CHANGE_ME"
    Write-Host "Проверка: psql -h 127.0.0.1 -p $Port -U service_center_app -d service_center -c 'select count(*) from repair_order;'"
}

switch ($Action) {
    "init" { Init-Db }
    "start" { Start-Db }
    "stop" { Stop-Db }
    "status" { if (Test-Ready) { Write-Host "работает на порту $Port" } else { Write-Host "не запущен" } }
    "reset" {
        Stop-Db
        Remove-Item $dbDir -Recurse -Force -ErrorAction SilentlyContinue
        Init-Db
    }
}
