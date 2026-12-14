-- =============================================================================
--  Лабораторная работа №3. Подключение к базе данных и просмотр данных
--  ФИО:               Тронев В. Н.
--  Группа:            2-ИИЭиГО-113М
--  Предметная область: сервисный центр по ремонту цифровой техники
--  СУБД:              PostgreSQL 18.6
--
--  Роль приложения сервисного центра: чтение + минимальные права записи
--  по таблице трассировки ЛР2 (C2, C3, C4, C6); остальные таблицы — только SELECT.
--  Выполнять от суперпользователя (postgres) после создания схемы:
--
--      psql -U postgres -d postgres -f backend/sql/roles.sql
--
--  Пароль в файле — заглушка. Сразу после выполнения задайте настоящий
--  пароль на своём компьютере (в архив/репозиторий он не попадает):
--
--      psql -U postgres -d postgres -c "ALTER ROLE service_center_app PASSWORD '<APP_PASSWORD>';"
--
--  и пропишите его же в backend/.env (DB_PASSWORD).
-- =============================================================================

-- 1. Роль с правом входа, без прав администратора.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_center_app') THEN
        CREATE ROLE service_center_app
            LOGIN
            PASSWORD 'CHANGE_ME'
            NOSUPERUSER
            NOCREATEDB
            NOCREATEROLE
            NOINHERIT
            NOBYPASSRLS;
    END IF;
END
$$;

-- Пароль-заглушка в самом скрипте; настоящий задаётся отдельной командой.
ALTER ROLE service_center_app PASSWORD 'CHANGE_ME';

-- 2. Подключение только к этой БД (у PUBLIC отзываем).
REVOKE ALL ON DATABASE postgres FROM PUBLIC;
GRANT CONNECT ON DATABASE postgres TO service_center_app;

-- 3. Схема: читать можно, создавать объекты — нельзя.
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO service_center_app;

-- 4. Права только на нужные 12 таблиц (без ALL TABLES — лишнего не выдаём).
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM service_center_app;

GRANT SELECT ON
    public.repair_order,
    public.client,
    public.device,
    public.device_model,
    public.device_type,
    public.request_status,
    public.work_type,
    public.part,
    public.employee,
    public.performed_work,
    public.installed_part,
    public.payment,
    public.refund
TO service_center_app;

-- 5. Явный запрет записи: INSERT/UPDATE/DELETE невозможны.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
    ON ALL TABLES IN SCHEMA public
    FROM service_center_app;

-- 6. Права записи по таблице трассировки ЛР2 (C2, C3, C4, C6).
--    C2: INSERT client, device, repair_order.
--    C3: INSERT performed_work, installed_part; UPDATE repair_order.
--    C4: soft delete repair_order (UPDATE deleted_at); физического DELETE нет.
--    C6: INSERT payment.
--    C7: INSERT refund — возврат средств при уменьшении стоимости работ.
--    Каталоги device_type, device_model, request_status, work_type, part
--    и employee не изменяются ни одним сценарием — остаются только SELECT.
--    client/device не редактируются и не удаляются: только INSERT в C2.
--    work_type/part в C3 читаются; «Д» в трассировке относится к добавлению
--    работы/запчасти в заявку, то есть к performed_work/installed_part,
--    а не к изменению самих справочников.
GRANT INSERT ON
    public.client,
    public.device,
    public.repair_order,
    public.performed_work,
    public.installed_part,
    public.payment,
    public.refund
TO service_center_app;

GRANT UPDATE ON
    public.repair_order
TO service_center_app;

GRANT DELETE ON
    public.performed_work,
    public.installed_part,
    public.payment
TO service_center_app;

-- 6.1. Identity-последовательности для INSERT в client/device/repair_order/payment.
--      Это не табличное DML-право, а поддержка генерации суррогатных ключей.
GRANT USAGE, SELECT ON SEQUENCE
    public.client_client_id_seq,
    public.device_device_id_seq,
    public.repair_order_repair_order_id_seq,
    public.payment_payment_id_seq,
    public.refund_refund_id_seq
TO service_center_app;

-- 7. На шаге 2 сессия не read-only принудительно: проверяем именно
--    permission denied, а не "read-only transaction". Права на запись
--    выданы выше, в разделе 6.
ALTER ROLE service_center_app RESET default_transaction_read_only;

-- 8. Серверные таймауты (дублируют настройки Laravel).
ALTER ROLE service_center_app SET statement_timeout = '30s';
ALTER ROLE service_center_app SET idle_in_transaction_session_timeout = '60s';
ALTER ROLE service_center_app SET lock_timeout = '5s';

-- 9. Проверка после выполнения (от postgres):
--    SELECT has_table_privilege('service_center_app', 'repair_order', 'SELECT');  -- t
--    SELECT has_table_privilege('service_center_app', 'repair_order', 'INSERT');  -- t
--    SELECT has_table_privilege('service_center_app', 'repair_order', 'UPDATE');  -- t
--    SELECT has_table_privilege('service_center_app', 'repair_order', 'DELETE');  -- t
--    SELECT has_table_privilege('service_center_app', 'client', 'INSERT');        -- t
--    SELECT has_table_privilege('service_center_app', 'client', 'UPDATE');        -- f
--    SELECT has_table_privilege('service_center_app', 'work_type', 'INSERT');     -- f

-- 10. Готовые проверки для отчёта (выполняются после выдачи прав).
SELECT
    has_database_privilege('service_center_app', 'postgres', 'CONNECT') AS connect,
    has_schema_privilege('service_center_app', 'public', 'USAGE')       AS usage,
    has_schema_privilege('service_center_app', 'public', 'CREATE')      AS create_schema,
    has_table_privilege('service_center_app', 'repair_order', 'SELECT') AS select_ro,
    has_table_privilege('service_center_app', 'repair_order', 'INSERT') AS insert_ro;

SELECT rolname, rolcanlogin, rolsuper, rolcreaterole, rolcreatedb
FROM pg_roles
WHERE rolname = 'service_center_app';

SELECT pid, usename, state, backend_start
FROM pg_stat_activity
WHERE usename = 'service_center_app'
ORDER BY pid;

-- 11. Контрольный запрос из шага 8: список выданных смартфонов за период.
SELECT ro.repair_order_id, ro.received_at::date
FROM repair_order ro
JOIN device d        ON d.device_id = ro.device_id
JOIN device_model dm ON dm.device_model_id = d.device_model_id
JOIN device_type dt  ON dt.device_type_id = dm.device_type_id
WHERE ro.request_status_id = 5
  AND dt.device_type_id = 1
  AND ro.received_at >= ('2026-09-01'::date)::timestamptz
  AND ro.received_at <  (('2026-11-30'::date) + INTERVAL '1 day')::timestamptz
ORDER BY ro.received_at DESC, ro.repair_order_id DESC;
