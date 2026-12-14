-- Лабораторная работа 4
-- ФИО:    Тронев Владимир Николаевич
-- Группа: 113М
-- Предметная область: сервисный центр по ремонту цифровой техники
-- СУБД: PostgreSQL 16

\echo 'lab4_data: подготовка 100000 заявок'

SET search_path TO public;
SET client_encoding = 'UTF8';
SET statement_timeout = 0;

-- 1. Проверка объёма и подготовка генерации
DO $$
DECLARE
    current_orders integer;
    rows_to_add    integer;
BEGIN
    SELECT count(*) INTO current_orders FROM repair_order;

    IF current_orders >= 50000 THEN
        RAISE NOTICE 'lab4_data: в repair_order уже % строк, загрузка пропущена', current_orders;
        RETURN;
    END IF;

    rows_to_add := 100000 - current_orders;

    
    
-- 2. Формирование заявок
    INSERT INTO repair_order (
        client_id,
        device_id,
        request_status_id,
        accepted_employee_id,
        assigned_employee_id,
        primary_order_id,
        received_at,
        submission_method,
        claimed_defect,
        intake_condition,
        diagnostics_result,
        planned_ready_on,
        issued_at,
        deleted_at
    )
    SELECT
        1 + ((n * 7) % 14),
        1 + ((n * 11) % 16),
        CASE
            WHEN n % 100 < 55 THEN 1 + (n % 4)
            WHEN n % 100 < 90 THEN 5
            ELSE 6
        END,
        1 + (n % 8),
        1 + ((n + 2) % 8),
        NULL,
        TIMESTAMPTZ '2025-01-01 09:00:00+04'
            + ((n % 730) * INTERVAL '1 day')
            + ((n % 10) * INTERVAL '1 hour'),
        (ARRAY['онлайн', 'в пункте', 'курьер'])[1 + (n % 3)],
        'Неисправность устройства: нестабильная работа, требуется диагностика и ремонт. ' || n::text,
        CASE WHEN n % 5 = 0 THEN 'Комплект: зарядное устройство, следы эксплуатации' END,
        CASE WHEN n % 3 = 0 THEN 'Диагностика выполнена, неисправность подтверждена' END,
        (TIMESTAMPTZ '2025-01-01 09:00:00+04'
            + ((n % 730) * INTERVAL '1 day'))::date + 3,
        CASE
            WHEN (CASE
                    WHEN n % 100 < 55 THEN 1 + (n % 4)
                    WHEN n % 100 < 90 THEN 5
                    ELSE 6
                  END) = 5
            THEN TIMESTAMPTZ '2025-01-01 09:00:00+04'
                + ((n % 730) * INTERVAL '1 day')
                + ((n % 10) * INTERVAL '1 hour')
                + ((1 + (n % 9)) * INTERVAL '1 day')
            ELSE NULL
        END,
        NULL
    FROM generate_series(1, rows_to_add) AS g(n);

    
-- 3. Формирование платежей
    INSERT INTO payment (repair_order_id, employee_id, paid_at, amount, payment_method, purpose)
    SELECT
        ro.repair_order_id,
        1 + (ro.repair_order_id % 8),
        ro.issued_at,
        5000 + (ro.repair_order_id % 10000),
        (ARRAY['наличные', 'карта', 'перевод'])[1 + (ro.repair_order_id % 3)],
        'окончательный расчёт'
    FROM repair_order ro
    WHERE ro.request_status_id = 5
      AND ro.issued_at IS NOT NULL
      AND NOT EXISTS (
          SELECT 1 FROM payment p WHERE p.repair_order_id = ro.repair_order_id
      );

    
-- 4. Формирование выполненных работ
    INSERT INTO performed_work (
        repair_order_id, work_type_id, performed_on, actual_hours,
        price_at_work, note, warranty_days, warranty_until, warranty_voided
    )
    SELECT
        ro.repair_order_id,
        1 + (ro.repair_order_id % 15),
        (ro.received_at + INTERVAL '1 day')::date,
        1 + (ro.repair_order_id % 4),
        500 + (ro.repair_order_id % 5000),
        'Работа в рамках учебного набора lab4_data',
        0,
        NULL,
        false
    FROM repair_order ro
    WHERE ro.repair_order_id % 5 = 0
    ON CONFLICT (repair_order_id, work_type_id) DO NOTHING;

    
-- 5. Формирование установленных деталей
    INSERT INTO installed_part (
        repair_order_id, part_id, qty, price_at_install, installed_on,
        warranty_days, warranty_until, warranty_voided
    )
    SELECT
        ro.repair_order_id,
        1 + (ro.repair_order_id % 42),
        1,
        1000 + (ro.repair_order_id % 12000),
        (ro.received_at + INTERVAL '2 day')::date,
        0,
        NULL,
        false
    FROM repair_order ro
    WHERE ro.repair_order_id % 7 = 0
    ON CONFLICT (repair_order_id, part_id) DO NOTHING;

    RAISE NOTICE 'lab4_data: добавлено % заявок', rows_to_add;
END $$;

-- 6. Сбор статистики планировщика
ANALYZE repair_order;
ANALYZE payment;
ANALYZE performed_work;
ANALYZE installed_part;

\echo 'lab4_data: готово'
-- 7. Контроль объёмов данных
SELECT
    (SELECT count(*) FROM repair_order) AS repair_order_rows,
    (SELECT count(*) FROM payment)      AS payment_rows,
    (SELECT count(*) FROM performed_work) AS performed_work_rows,
    (SELECT count(*) FROM installed_part) AS installed_part_rows;

