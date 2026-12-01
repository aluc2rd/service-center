# Service Center — ЛР3 по СУБД

Веб-приложение сервисного центра по ремонту цифровой техники: Laravel 11 + PostgreSQL 18 + React 18 + TypeScript. Реализованы список заявок, карточка, оплата и статистика; backend работает в режиме чтения.

## Стек

- PHP 8.5 / Laravel 11.57;
- PostgreSQL 18.6, драйвер `pdo_pgsql`;
- React 18, Vite 5, TypeScript;
- без ORM: SQL находится в репозиториях.

## Структура

```text
backend/                 Laravel API
  app/Http/Controllers/  приём HTTP-запросов, без SQL
  app/Http/Requests/     валидация query-параметров
  app/Services/          фильтры, сортировка, пагинация
  app/Repositories/      SQL + bindings + маппинг
  app/Database/          PostgresConnector (DSN, таймауты)
  app/Exceptions/        PDOException → JSON без stack trace
  config/database.php    единая настройка pgsql
  sql/roles.sql          роль service_center_app: SELECT + минимальные DML

frontend/                React SPA
  src/pages/             E1, E2, E5, E7, E8
  src/design/            компоненты Framer-дизайна
  src/api/               HTTP-клиент, без SQL

DB/                      schema.sql, data.sql, дамп lr3_postgres.sql
README.md                этот файл
```

## Требования

- PHP 8.2+ с `pdo_pgsql`, `fileinfo`, `mbstring`, `openssl`;
- Composer 2;
- Node.js 20+ и npm;
- PostgreSQL 18 на `127.0.0.1:5432`.

```powershell
php -v
php -m | findstr /i "pdo_pgsql fileinfo mbstring"
composer --version
node -v
```

Если `fileinfo` отсутствует, включите `extension=fileinfo` в `C:\php\php.ini`.

## База и роль

```powershell
$env:PGPASSWORD='<POSTGRES_PASSWORD>'
$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

# Восстановление схемы и демо-данных (21 заявка)
& $psql -h 127.0.0.1 -p 5432 -U postgres -d postgres -f DB/lr3_postgres.sql

# Роль приложения: SELECT на 12 таблиц + минимальные DML по трассировке
& $psql -h 127.0.0.1 -p 5432 -U postgres -d postgres -f backend/sql/roles.sql

# Настоящий пароль роли — только локально
& $psql -h 127.0.0.1 -p 5432 -U postgres -d postgres `
  -c "ALTER ROLE service_center_app PASSWORD '<APP_PASSWORD>';"
```

`DB/lr3_postgres.sql` пересоздаёт таблицы в целевой БД. Если в `postgres` уже есть другие данные, используйте отдельную БД и поправьте `DB_DATABASE`/`GRANT CONNECT`.

## Backend

```powershell
cd backend
composer install
copy .env.example .env
# DB_DATABASE=postgres, DB_USERNAME=service_center_app, DB_PASSWORD=<APP_PASSWORD>
php artisan key:generate
php artisan config:clear
php artisan serve --host=127.0.0.1 --port=8000
```

`backend/.env` не коммитится; в репозитории только `.env.example` без пароля.

## Frontend

```powershell
cd ..\frontend
npm ci
"VITE_API_BASE_URL=http://127.0.0.1:8000/api" | Set-Content .env -Encoding Ascii
npm run dev
```

Приложение: http://localhost:5173/  
API: http://127.0.0.1:8000/api/health

## API

| Метод | Маршрут | Назначение |
|---|---|---|
| GET | `/api/health` | проверка соединения |
| GET | `/api/repair-orders` | список с фильтрами и пагинацией |
| POST | `/api/repair-orders` | C2: создание заявки, `INSERT ... RETURNING` |
| PATCH | `/api/repair-orders/{id}` | C3: редактирование, `UPDATE ... WHERE repair_order_id` |
| GET | `/api/repair-orders/{id}/delete-preview` | C4: подсчёт CASCADE/SET NULL перед удалением |
| DELETE | `/api/repair-orders/{id}` | C4: удаление по ключу с проверкой rowcount |
| POST | `/api/repair-orders/{id}/issue` | шаг 5: транзакционная выдача заявки + работа |
| GET | `/api/repair-orders/{id}` | карточка заявки |
| GET | `/api/repair-orders/stats` | статистика |
| GET | `/api/clients` | клиенты для выбора |
| POST | `/api/clients` | C2/A1: новый клиент |
| GET | `/api/devices` | устройства для выбора |
| POST | `/api/devices` | C2/A2: новое устройство |
| GET | `/api/device-models` | модели для каскадного списка |
| GET | `/api/employees` | действующие сотрудники |
| GET | `/api/request-statuses` | справочник статусов |
| GET | `/api/device-types` | справочник типов устройств |
| GET | `/api/work-types` | справочник видов работ |

## Проверка

```powershell
curl.exe http://127.0.0.1:8000/api/health
# {"user":"service_center_app", ...}

curl.exe "http://127.0.0.1:8000/api/repair-orders?per_page=1"
# total 21
```

Под ролью приложения:

```powershell
$env:PGPASSWORD='<APP_PASSWORD>'
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h 127.0.0.1 -p 5432 `
  -U service_center_app -d postgres -c "SELECT count(*) FROM repair_order;"

# должно завершиться permission denied
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h 127.0.0.1 -p 5432 `
  -U service_center_app -d postgres -c "INSERT INTO request_status (name) VALUES ('role_check');"
```

## Безопасность

- `backend/.env` и `frontend/.env` не входят в git;
- в `roles.sql` пароль — заглушка `CHANGE_ME`;
- роль `service_center_app` имеет `SELECT` на 12 таблиц и минимальные права записи по трассировке ЛР2: `INSERT` на `client`, `device`, `repair_order`, `performed_work`, `installed_part`, `payment`; `UPDATE` только на `repair_order`; `DELETE` на `repair_order` и каскадные дочерние таблицы. Справочники и каталоги остаются только для чтения;
- SQL-значения передаются через bindings, сортировка — по белому списку;
- в репозитории только корневой `README.md`; остальные `.md` игнорируются.

## Ошибки БД

Словарь `backend/config/db_errors.php` сопоставляет SQLSTATE и имя ограничения с полем формы и понятным сообщением. Клиентские проверки можно отключить:

```ini
VITE_FORM_VALIDATION=false
```

Тогда сообщение приходит из ответа API (по SQLSTATE/constraint) и показывается рядом с полем.
