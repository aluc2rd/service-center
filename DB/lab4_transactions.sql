-- Лабораторная работа 4
-- ФИО:    Тронев Владимир Николаевич
-- Группа: 113М
-- Предметная область: сервисный центр по ремонту цифровой техники
-- СУБД: PostgreSQL 16

\echo 'lab4_transactions: старт'
SET search_path TO public;
SET client_encoding = 'UTF8';
SET statement_timeout = 0;

-- 1. Подготовка тестовой заявки
DELETE FROM payment
WHERE repair_order_id IN (
    SELECT repair_order_id FROM repair_order
    WHERE claimed_defect = 'LAB4 TRANSACTION TEST: выдача заявки, работа и оплата'
);
DELETE FROM performed_work
WHERE repair_order_id IN (
    SELECT repair_order_id FROM repair_order
    WHERE claimed_defect = 'LAB4 TRANSACTION TEST: выдача заявки, работа и оплата'
);
DELETE FROM repair_order
WHERE claimed_defect = 'LAB4 TRANSACTION TEST: выдача заявки, работа и оплата';

INSERT INTO repair_order (
    client_id, device_id, request_status_id,
    accepted_employee_id, assigned_employee_id,
    received_at, submission_method, claimed_defect,
    intake_condition, planned_ready_on
)
VALUES (
    1, 1, 1, 1, 1,
    now() - INTERVAL '2 days', 'в пункте',
    'LAB4 TRANSACTION TEST: выдача заявки, работа и оплата',
    NULL, (now() - INTERVAL '2 days')::date + 3
)
RETURNING repair_order_id AS order_id
\gset

\echo 'Исходное состояние:'
SELECT ro.repair_order_id, rs.name AS status, ro.issued_at,
       (SELECT count(*) FROM performed_work pw WHERE pw.repair_order_id = ro.repair_order_id) AS works,
       (SELECT count(*) FROM payment p WHERE p.repair_order_id = ro.repair_order_id) AS payments
FROM repair_order ro
JOIN request_status rs ON rs.request_status_id = ro.request_status_id
WHERE ro.repair_order_id = :order_id;

-- 2. Фиксация изменений
\echo '1. Фиксация: BEGIN ... COMMIT'
BEGIN;
UPDATE repair_order
SET request_status_id = 5,
    issued_at = now(),
    diagnostics_result = 'Диагностика выполнена, работа принята'
WHERE repair_order_id = :order_id;

INSERT INTO performed_work (
    repair_order_id, work_type_id, performed_on, actual_hours,
    price_at_work, note, warranty_days, warranty_until, warranty_voided
)
VALUES (
    :order_id, 1, CURRENT_DATE, 1.00, 500.00,
    'Работа в транзакции фиксации', 0, NULL, false
);

INSERT INTO payment (
    repair_order_id, employee_id, paid_at, amount, payment_method, purpose
)
VALUES (
    :order_id, 1, now(), 500.00, 'карта', 'окончательный расчёт'
);
COMMIT;

SELECT ro.repair_order_id, rs.name AS status, ro.issued_at,
       (SELECT count(*) FROM performed_work pw WHERE pw.repair_order_id = ro.repair_order_id) AS works,
       (SELECT count(*) FROM payment p WHERE p.repair_order_id = ro.repair_order_id) AS payments,
       (SELECT COALESCE(sum(p.amount), 0) FROM payment p WHERE p.repair_order_id = ro.repair_order_id) AS paid
FROM repair_order ro
JOIN request_status rs ON rs.request_status_id = ro.request_status_id
WHERE ro.repair_order_id = :order_id;

-- 3. Полный откат
\echo '2. Полный откат: BEGIN ... ROLLBACK'
UPDATE repair_order
SET request_status_id = 1,
    issued_at = NULL,
    diagnostics_result = NULL
WHERE repair_order_id = :order_id;
DELETE FROM payment WHERE repair_order_id = :order_id;
DELETE FROM performed_work WHERE repair_order_id = :order_id;

BEGIN;
UPDATE repair_order
SET request_status_id = 5,
    issued_at = now(),
    diagnostics_result = 'Это изменение должно откатиться'
WHERE repair_order_id = :order_id;

INSERT INTO performed_work (
    repair_order_id, work_type_id, performed_on, actual_hours,
    price_at_work, note, warranty_days, warranty_until, warranty_voided
)
VALUES (
    :order_id, 2, CURRENT_DATE, 1.00, 700.00,
    'Работа в откате', 0, NULL, false
);

INSERT INTO payment (
    repair_order_id, employee_id, paid_at, amount, payment_method, purpose
)
VALUES (
    :order_id, 1, now(), 700.00, 'карта', 'окончательный расчёт'
);
ROLLBACK;

SELECT ro.repair_order_id, rs.name AS status, ro.issued_at,
       (SELECT count(*) FROM performed_work pw WHERE pw.repair_order_id = ro.repair_order_id) AS works,
       (SELECT count(*) FROM payment p WHERE p.repair_order_id = ro.repair_order_id) AS payments
FROM repair_order ro
JOIN request_status rs ON rs.request_status_id = ro.request_status_id
WHERE ro.repair_order_id = :order_id;

-- 4. Частичный откат до точки сохранения
\echo '3. SAVEPOINT: BEGIN ... SAVEPOINT ... ROLLBACK TO ... COMMIT'
BEGIN;
UPDATE repair_order
SET request_status_id = 5,
    issued_at = now(),
    diagnostics_result = 'Основное изменение сохранено'
WHERE repair_order_id = :order_id;

INSERT INTO performed_work (
    repair_order_id, work_type_id, performed_on, actual_hours,
    price_at_work, note, warranty_days, warranty_until, warranty_voided
)
VALUES (
    :order_id, 1, CURRENT_DATE, 1.00, 500.00,
    'Основная работа, сохраняется', 0, NULL, false
);

INSERT INTO payment (
    repair_order_id, employee_id, paid_at, amount, payment_method, purpose
)
VALUES (
    :order_id, 1, now(), 500.00, 'карта', 'окончательный расчёт'
);

SAVEPOINT lab4_extra;

INSERT INTO performed_work (
    repair_order_id, work_type_id, performed_on, actual_hours,
    price_at_work, note, warranty_days, warranty_until, warranty_voided
)
VALUES (
    :order_id, 2, CURRENT_DATE, 1.00, 700.00,
    'Дополнительная работа, должна откатиться', 0, NULL, false
);

ROLLBACK TO SAVEPOINT lab4_extra;
COMMIT;

SELECT ro.repair_order_id, rs.name AS status, ro.issued_at,
       (SELECT count(*) FROM performed_work pw WHERE pw.repair_order_id = ro.repair_order_id) AS works,
       (SELECT count(*) FROM payment p WHERE p.repair_order_id = ro.repair_order_id) AS payments,
       (SELECT string_agg(pw.note, ', ' ORDER BY pw.work_type_id)
        FROM performed_work pw WHERE pw.repair_order_id = ro.repair_order_id) AS work_notes
FROM repair_order ro
JOIN request_status rs ON rs.request_status_id = ro.request_status_id
WHERE ro.repair_order_id = :order_id;

-- 5. Очистка тестовых данных
DELETE FROM payment WHERE repair_order_id = :order_id;
DELETE FROM performed_work WHERE repair_order_id = :order_id;
DELETE FROM repair_order WHERE repair_order_id = :order_id;

\echo 'lab4_transactions: тестовая заявка удалена'
