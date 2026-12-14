# Service Center — сервисный центр по ремонту цифровой техники

REST API и SPA для сервисного центра по ремонту цифровой техники.
Приложение охватывает заявки на ремонт, клиентов, устройства, сотрудников,
работы, запчасти, платежи, возвраты и статистику.

**Стек:** Laravel 11 / PHP 8.2+, PostgreSQL 16+ (локально проверено на 18.6),
React 18 / TypeScript / Vite 5.

![Список заявок](screenshots/orders.png)

*Список заявок: поиск, фильтры, статусы и быстрые действия.*

---

## Возможности

### Заявки

- список с поиском, фильтрами, сортировкой и пагинацией;
- карточка заявки с клиентом, устройством, статусом и историей;
- создание и редактирование заявки;
- запрет второй активной заявки по одному устройству;
- статусная модель: «Принята», «На диагностике», «В ремонте»,
  «Готова к выдаче», «Выдана», «Отменена»;
- обязательный исполнитель для статуса «В ремонте»;
- выдача только после полной оплаты;
- мягкое удаление: заявка скрывается из списка, но остаётся в БД;
- удаление доступно только для выданных и отменённых заявок.

<img src="screenshots/order-edit.png" alt="Редактирование заявки" width="80%">

*Карточка заявки: данные, статус, выполненные работы, запчасти и гарантия.*

### Работы, запчасти и деньги

- добавление, изменение и удаление выполненных работ;
- добавление, изменение и удаление установленных запчастей;
- платежи с контролем остатка к оплате;
- возвраты как отдельные финансовые события;
- расчёт итогов: работы, запчасти, оплачено, возвращено, остаток, переплата;
- запрет операций по закрытым заявкам;
- транзакционная выдача заявки вместе с работой.

![Оплата по заявке](screenshots/payment.png)

*Оплата: итог по заявке, остаток к оплате, история платежей и возвраты.*

### Гарантия

- гарантийные сроки по работам и деталям;
- поиск прошлых заявок по устройству для гарантийного обращения;
- отображение действующих гарантийных работ и деталей;
- аннулирование гарантии по конкретной работе или детали;
- гарантийные позиции не оплачиваются повторно;
- сохранение истории при мягком удалении заявки.

### Статистика

- количество заявок, выручка и средний чек;
- разбивка по типам устройств;
- фильтры по периоду;
- выручка считается по ценам на момент выполнения работ и установки деталей.

![Статистика ремонтов](screenshots/statistics.png)

*Статистика: период, выручка, средний чек и разбивка по типам устройств.*

---

## Архитектура

```text
backend/                         Laravel API
  app/Http/Controllers/          HTTP-слой, без SQL
  app/Http/Requests/             валидация параметров
  app/Services/                  бизнес-правила и транзакции
  app/Repositories/              SQL, bindings и маппинг
  app/Database/                  PDO-подключение к PostgreSQL
  app/Exceptions/                ошибки бизнес-правил и БД в JSON
  config/database.php            единая конфигурация pgsql
  sql/                           миграции, роли и демо-скрипты

frontend/                        React SPA
  src/api/                       HTTP-клиент
  src/pages/                     страницы приложения
  src/components/                переиспользуемые компоненты
  src/design/                    вёрстка по макетам Framer
  src/design/styles/             стили экранов

DB/                              SQL-схема, данные и материалы SQL-анализа
README.md                        документация проекта
```

ORM не используется: SQL находится в репозиториях, бизнес-правила — в сервисах,
контроллеры отвечают только за HTTP-валидацию и ответ.

---

## Требования

- PHP 8.2+ с расширениями `pdo`, `pdo_pgsql`, `mbstring`, `fileinfo`, `openssl`;
- Composer 2;
- Node.js 20+ и npm;
- PostgreSQL 16+ на `127.0.0.1:5432`.

Проверка окружения:

```powershell
php -v
php -m | findstr /i "pdo_pgsql fileinfo mbstring"
composer --version
node -v
npm -v
```

---

## Быстрый запуск

### 1. База данных

Для существующей базы приложения используется дамп:

```powershell
$env:PGPASSWORD='<POSTGRES_PASSWORD>'
$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

& $psql -h 127.0.0.1 -p 5432 -U postgres -d postgres -f DB/lr3_postgres.sql
& $psql -h 127.0.0.1 -p 5432 -U postgres -d postgres -f backend/sql/roles.sql
```

`DB/lr3_postgres.sql` — актуальный снимок схемы и данных, несмотря на имя:
он содержит `refund`, `deleted_at` и `warranty_voided`.

> `DB/schema.sql` удаляет и пересоздаёт таблицы. Не запускать в базе с рабочими
> данными. Для чистой установки использовать отдельную базу.

Роль приложения:

```powershell
& $psql -h 127.0.0.1 -p 5432 -U postgres -d postgres `
  -c "ALTER ROLE service_center_app PASSWORD '<APP_PASSWORD>';"
```

### 2. Backend

```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan config:clear
php artisan serve --host=127.0.0.1 --port=8000
```

В `backend/.env`:

```ini
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=postgres
DB_USERNAME=service_center_app
DB_PASSWORD=<APP_PASSWORD>
```

### 3. Frontend

```powershell
cd ..\frontend
npm ci
"VITE_API_BASE_URL=http://127.0.0.1:8000/api" | Set-Content .env -Encoding Ascii
npm run dev -- --host 127.0.0.1 --port 5173
```

Приложение: <http://localhost:5173/>  
API: <http://127.0.0.1:8000/api/health>

---

## API

| Метод | Маршрут | Назначение |
|---|---|---|
| GET | `/api/health` | проверка API и подключения к БД |
| GET | `/api/repair-orders` | список заявок |
| GET | `/api/repair-orders/stats` | статистика |
| GET | `/api/repair-orders/warranty-candidates` | прошлые заявки устройства для гарантии |
| GET | `/api/repair-orders/{id}/warranty-coverage` | гарантийные работы и детали |
| GET | `/api/repair-orders/{id}` | карточка заявки |
| POST | `/api/repair-orders` | создание заявки |
| PATCH | `/api/repair-orders/{id}` | редактирование заявки |
| GET | `/api/repair-orders/{id}/delete-preview` | связанные записи перед скрытием |
| DELETE | `/api/repair-orders/{id}` | мягкое удаление |
| POST | `/api/repair-orders/{id}/issue` | выдача заявки с работой |
| POST/PATCH/DELETE | `/api/repair-orders/{id}/works/...` | работы |
| POST/PATCH/DELETE | `/api/repair-orders/{id}/parts/...` | запчасти |
| POST/PATCH/DELETE | `/api/repair-orders/{id}/payments/...` | платежи |
| POST | `/api/repair-orders/{id}/refunds` | возврат средств |
| GET | `/api/clients`, `/api/devices` | справочники |
| POST | `/api/clients`, `/api/devices` | создание клиента/устройства |
| GET | `/api/device-types`, `/api/device-models` | типы и модели устройств |
| GET | `/api/employees`, `/api/request-statuses` | сотрудники и статусы |
| GET | `/api/work-types`, `/api/parts` | работы и запчасти |

Ошибки бизнес-правил возвращаются в JSON:

```json
{
  "error": "Текст ошибки",
  "code": "repair_order_not_found"
}
```

---

## Правила предметной области

- у устройства не может быть двух активных заявок;
- заявка создаётся только для существующих клиента и устройства;
- для статуса «В ремонте» обязателен исполнитель;
- статус «Выдана» требует полной оплаты;
- закрытые заявки нельзя редактировать;
- удаление — только мягкое и только для статусов «Выдана»/«Отменена»;
- платёж не может превышать остаток к оплате;
- возврат не может превышать сумму оплаты;
- гарантийные работы и детали повторно не оплачиваются;
- аннулирование гарантии возвращает позицию в оплату.

---

## SQL-анализ запросов

Файлы анализа находятся в `DB`:

| Файл | Назначение |
|---|---|
| `DB/lab4_data.sql` | генерация 100 000 заявок и связанных записей |
| `DB/lab4_plans.sql` | запросы A/B, `EXPLAIN (ANALYZE, BUFFERS)`, индексы |
| `DB/lab4_transactions.sql` | фиксация, полный откат и `SAVEPOINT` |

Запуск выполняется **только в отдельной базе** `service_center_lab4`.
Основная база `postgres` не используется.

В каталоге `framer/BD LR4` находятся:

- `sql/` — отдельные копии `schema.sql`, `data.sql` и файлов SQL-анализа;
- `run_lab4.cmd` — запуск SQL через `psql`;
- `reset_lab4.cmd` — полный сброс только `service_center_lab4`;
- `DBeaver/` — версии без psql-команд для DBeaver;
- отчёты и ответы на контрольные вопросы.

---

## Проверка

```powershell
# backend
cd backend
php artisan test

# frontend
cd ..\frontend
npm run typecheck
npm run build
```

Проверка API:

```powershell
curl.exe http://127.0.0.1:8000/api/health
curl.exe "http://127.0.0.1:8000/api/repair-orders?per_page=1"
```

---

## Безопасность

- `backend/.env` и `frontend/.env` не входят в git;
- в `backend/sql/roles.sql` пароль роли — заглушка;
- роль `service_center_app` имеет только необходимые `SELECT`/DML-права;
- SQL-значения передаются через bindings;
- сортировка выполняется по белому списку полей;
- ошибки БД не раскрывают stack trace;
- физического удаления заявок нет: используется `deleted_at`.

---

## Статус

Основная база и база SQL-анализа разделены; файлы анализа предназначены
только для `service_center_lab4`.
