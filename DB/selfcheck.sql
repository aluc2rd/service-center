-- Шаг 5. Автоматическая проверка ожидаемых результатов

-- Т1. Запрос №4 (LEFT JOIN): должно быть ровно 11 клиентов, и ровно у одного order_count = 0
SELECT 'T1_Q04_left_join' AS test,
       CASE WHEN (SELECT COUNT(*) FROM (
              SELECT c.client_id, COUNT(ro.repair_order_id) AS cnt
              FROM client c LEFT JOIN repair_order ro ON ro.client_id = c.client_id
              GROUP BY c.client_id) x) = 11
            AND (SELECT COUNT(*) FROM (
              SELECT c.client_id, COUNT(ro.repair_order_id) AS cnt
              FROM client c LEFT JOIN repair_order ro ON ro.client_id = c.client_id
              GROUP BY c.client_id) y WHERE y.cnt = 0) = 1
            THEN 'PASS' ELSE 'FAIL' END AS result;

-- Т2. Запрос №12 (HAVING): должна вернуться ровно 1 строка, и это 'Диагностика'
SELECT 'T2_Q12_having' AS test,
       CASE WHEN (SELECT COUNT(*) FROM (
              SELECT wt.name
              FROM performed_work pw
              JOIN repair_order ro ON ro.repair_order_id = pw.repair_order_id
              JOIN work_type wt    ON wt.work_type_id    = pw.work_type_id
              WHERE pw.performed_on >= '01.09.2026'::DATE AND pw.performed_on < '01.11.2026'::DATE
              GROUP BY wt.name HAVING COUNT(*) > 3) x) = 1
            AND (SELECT wt.name FROM performed_work pw
              JOIN repair_order ro ON ro.repair_order_id = pw.repair_order_id
              JOIN work_type wt    ON wt.work_type_id    = pw.work_type_id
              WHERE pw.performed_on >= '01.09.2026'::DATE AND pw.performed_on < '01.11.2026'::DATE
              GROUP BY wt.name HAVING COUNT(*) > 3) = 'Диагностика'
            THEN 'PASS' ELSE 'FAIL' END AS result;

-- Т3. Запрос №17 (NOT EXISTS): запчасть 'BIOS-TP480' должна быть в списке неиспользованных
-- (их может быть несколько, но эта — точно должна быть)
SELECT 'T3_Q17_not_exists' AS test,
       CASE WHEN EXISTS (
              SELECT 1 FROM part p
              WHERE p.article = 'BIOS-TP480'
                AND NOT EXISTS (SELECT 1 FROM installed_part ip WHERE ip.part_id = p.part_id)
            )
            THEN 'PASS' ELSE 'FAIL' END AS result;

-- Т4. Запрос №21 (INTERSECT): должна вернуться ровно 1 строка, name = 'Диагностика'
SELECT 'T4_Q21_intersect' AS test,
       CASE WHEN (SELECT COUNT(*) FROM (
              SELECT wt.name FROM performed_work pw
              JOIN repair_order ro ON ro.repair_order_id = pw.repair_order_id
              JOIN work_type wt    ON wt.work_type_id    = pw.work_type_id
              WHERE ro.client_id = 1
              INTERSECT
              SELECT wt.name FROM performed_work pw
              JOIN repair_order ro ON ro.repair_order_id = pw.repair_order_id
              JOIN work_type wt    ON wt.work_type_id    = pw.work_type_id
              WHERE ro.client_id = 10) x) = 1
            THEN 'PASS' ELSE 'FAIL' END AS result;

-- Т5. Запрос №22 (EXCEPT): должна вернуться ровно 1 строка, article = 'TCH-GS22'
SELECT 'T5_Q22_except' AS test,
       CASE WHEN (SELECT COUNT(*) FROM (
              SELECT p.article FROM installed_part ip
              JOIN part p ON p.part_id = ip.part_id
              JOIN repair_order ro ON ro.repair_order_id = ip.repair_order_id
              WHERE ro.received_at >= '01.10.2026'::DATE AND ro.received_at < '01.11.2026'::DATE
              EXCEPT
              SELECT p.article FROM installed_part ip
              JOIN part p ON p.part_id = ip.part_id
              JOIN repair_order ro ON ro.repair_order_id = ip.repair_order_id
              WHERE ro.received_at >= '01.09.2026'::DATE AND ro.received_at < '01.10.2026'::DATE) x) = 1
            THEN 'PASS' ELSE 'FAIL' END AS result;

SELECT 
    c.client_id, 
    c.last_name || ' ' || c.first_name AS client_name,
    COUNT(ro.repair_order_id) AS order_count
FROM client c
LEFT JOIN repair_order ro ON ro.client_id = c.client_id
GROUP BY c.client_id, c.last_name, c.first_name
ORDER BY order_count ASC, c.client_id;