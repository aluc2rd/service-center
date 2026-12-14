-- Лабораторная работа 4
-- ФИО:    Тронев Владимир Николаевич
-- Группа: 113М
-- Предметная область: сервисный центр по ремонту цифровой техники
-- СУБД: PostgreSQL 16

\echo 'lab4_plans: исходные планы'
SET search_path TO public;
SET client_encoding = 'UTF8';
SET statement_timeout = 0;

\set a_narrow_from '2026-10-01'
\set a_narrow_to   '2026-11-01'
\set a_wide_from   '2026-01-01'
\set a_wide_to     '2027-01-01'

-- 1. Подготовка и оценка селективности запроса A
DROP INDEX IF EXISTS lab4_repair_order_received_at_idx;
DROP INDEX IF EXISTS lab4_installed_part_price_idx;
\echo 'A: selectivity (narrow / wide)'
SELECT
    count(*) FILTER (
        WHERE received_at >= :'a_narrow_from'::timestamptz
          AND received_at <  :'a_narrow_to'::timestamptz
    ) AS narrow_rows,
    count(*) FILTER (
        WHERE received_at >= :'a_wide_from'::timestamptz
          AND received_at <  :'a_wide_to'::timestamptz
    ) AS wide_rows,
    count(*) AS total_rows,
    round(100.0 * count(*) FILTER (
        WHERE received_at >= :'a_narrow_from'::timestamptz
          AND received_at <  :'a_narrow_to'::timestamptz
    ) / count(*), 4) AS narrow_percent,
    round(100.0 * count(*) FILTER (
        WHERE received_at >= :'a_wide_from'::timestamptz
          AND received_at <  :'a_wide_to'::timestamptz
    ) / count(*), 4) AS wide_percent
FROM repair_order;

-- 2. Исходный план запроса A для узкого диапазона
\echo 'A narrow: baseline EXPLAIN (ANALYZE, BUFFERS)'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_narrow_from'::timestamptz
  AND ro.received_at <  :'a_narrow_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A narrow: baseline repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_narrow_from'::timestamptz
  AND ro.received_at <  :'a_narrow_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A narrow: baseline repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_narrow_from'::timestamptz
  AND ro.received_at <  :'a_narrow_to'::timestamptz
ORDER BY ro.received_at;

-- 3. Исходный план запроса A для широкого диапазона
\echo 'A wide: baseline EXPLAIN (ANALYZE, BUFFERS)'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_wide_from'::timestamptz
  AND ro.received_at <  :'a_wide_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A wide: baseline repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_wide_from'::timestamptz
  AND ro.received_at <  :'a_wide_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A wide: baseline repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_wide_from'::timestamptz
  AND ro.received_at <  :'a_wide_to'::timestamptz
ORDER BY ro.received_at;

-- 4. Исходный план запроса B
\echo 'B: baseline EXPLAIN (ANALYZE, BUFFERS)'
EXPLAIN (ANALYZE, BUFFERS)
SELECT
    ip.repair_order_id,
    ip.part_id,
    p.name AS part_name,
    ip.price_at_install,
    ip.installed_on
FROM installed_part ip
JOIN part p ON p.part_id = ip.part_id
ORDER BY ip.price_at_install DESC, ip.installed_on ASC
LIMIT 5;

\echo 'B: baseline repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT
    ip.repair_order_id,
    ip.part_id,
    p.name AS part_name,
    ip.price_at_install,
    ip.installed_on
FROM installed_part ip
JOIN part p ON p.part_id = ip.part_id
ORDER BY ip.price_at_install DESC, ip.installed_on ASC
LIMIT 5;

\echo 'B: baseline repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT
    ip.repair_order_id,
    ip.part_id,
    p.name AS part_name,
    ip.price_at_install,
    ip.installed_on
FROM installed_part ip
JOIN part p ON p.part_id = ip.part_id
ORDER BY ip.price_at_install DESC, ip.installed_on ASC
LIMIT 5;

-- 5. Индекс для запроса A
\echo 'A: create index'
CREATE INDEX lab4_repair_order_received_at_idx
    ON repair_order (received_at);
ANALYZE repair_order;

\echo 'A: index size'
SELECT pg_size_pretty(pg_relation_size('lab4_repair_order_received_at_idx')) AS index_size;

-- 6. План запроса A после индекса
\echo 'A narrow: after index'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_narrow_from'::timestamptz
  AND ro.received_at <  :'a_narrow_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A narrow: after index repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_narrow_from'::timestamptz
  AND ro.received_at <  :'a_narrow_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A narrow: after index repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_narrow_from'::timestamptz
  AND ro.received_at <  :'a_narrow_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A wide: after index'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_wide_from'::timestamptz
  AND ro.received_at <  :'a_wide_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A wide: after index repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_wide_from'::timestamptz
  AND ro.received_at <  :'a_wide_to'::timestamptz
ORDER BY ro.received_at;

\echo 'A wide: after index repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT ro.repair_order_id, ro.received_at, ro.submission_method, ro.claimed_defect
FROM repair_order ro
WHERE ro.received_at >= :'a_wide_from'::timestamptz
  AND ro.received_at <  :'a_wide_to'::timestamptz
ORDER BY ro.received_at;

DROP INDEX lab4_repair_order_received_at_idx;

-- 7. Индекс для запроса B
\echo 'B: create index'
CREATE INDEX lab4_installed_part_price_idx
    ON installed_part (price_at_install DESC, installed_on ASC)
    INCLUDE (repair_order_id, part_id);
ANALYZE installed_part;

\echo 'B: index size'
SELECT pg_size_pretty(pg_relation_size('lab4_installed_part_price_idx')) AS index_size;

-- 8. План запроса B после индекса
\echo 'B: after index'
EXPLAIN (ANALYZE, BUFFERS)
SELECT
    ip.repair_order_id,
    ip.part_id,
    p.name AS part_name,
    ip.price_at_install,
    ip.installed_on
FROM installed_part ip
JOIN part p ON p.part_id = ip.part_id
ORDER BY ip.price_at_install DESC, ip.installed_on ASC
LIMIT 5;

\echo 'B: after index repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT
    ip.repair_order_id,
    ip.part_id,
    p.name AS part_name,
    ip.price_at_install,
    ip.installed_on
FROM installed_part ip
JOIN part p ON p.part_id = ip.part_id
ORDER BY ip.price_at_install DESC, ip.installed_on ASC
LIMIT 5;

\echo 'B: after index repeat'
EXPLAIN (ANALYZE, BUFFERS)
SELECT
    ip.repair_order_id,
    ip.part_id,
    p.name AS part_name,
    ip.price_at_install,
    ip.installed_on
FROM installed_part ip
JOIN part p ON p.part_id = ip.part_id
ORDER BY ip.price_at_install DESC, ip.installed_on ASC
LIMIT 5;

DROP INDEX lab4_installed_part_price_idx;
ANALYZE installed_part;

-- 9. Завершение экспериментов
\echo 'lab4_plans: готово'
