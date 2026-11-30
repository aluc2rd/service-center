-- Лабораторная работа 3. Запросы к базе данных
-- ФИО:               Тронев В. Н.
-- Группа:            2-ИИЭиГО-113М
-- Предметная область: сервисный центр по ремонту цифровой техники
-- СУБД:              PostgreSQL 16
-- Цепочка выполнения: schema.sql -> data.sql -> alter.sql -> queries.sql






-- БЛОК А. Выборка из одной таблицы
-- 1. BETWEEN. Какие заявки были приняты в период с 1 по 31 октября 2026 года?
-- Ожидается: 2 строки — заявки 16 и 17.
-- Виды: 1 (BETWEEN по датам)
SELECT
    ro.repair_order_id,
    ro.received_at,
    ro.submission_method,
    ro.claimed_defect
FROM
    repair_order ro
WHERE
    ro.received_at >= '01.10.2026'::DATE
    AND ro.received_at < '01.11.2026'::DATE
ORDER BY
    ro.received_at;


-- 2. ILIKE. Найдите все заявки, в описании неисправности которых упоминается слово «экран».
-- Ожидается: заявки 1, 4, 9, 16, 18 (в описаниях есть «экран»/«стекла»).
-- Виды: 2 (ILIKE)
SELECT
    ro.repair_order_id,
    ro.claimed_defect
FROM
    repair_order ro
WHERE
    ro.claimed_defect ILIKE '%экран%'
ORDER BY
    ro.repair_order_id;


-- 3. IN. Какие устройства относятся к типам «Смартфон» или «Планшет»?
-- Ожидается: устройства моделей 1,2,3,6 (Смартфон) и 6 (Планшет) — много строк.
-- Виды: 3 (IN со списком), 15 (INNER JOIN ≥3 таблиц)
SELECT
    d.device_id,
    d.serial_number,
    dm.name AS model_name,
    dt.name AS type_name
FROM
    device d
    JOIN device_model dm ON dm.device_model_id = d.device_model_id
    JOIN device_type dt ON dt.device_type_id = dm.device_type_id
WHERE
    dt.name IN ('Смартфон', 'Планшет')
ORDER BY
    dt.name, dm.name, d.device_id;


-- 4. IS NULL, LEFT JOIN, COUNT. Выведите всех клиентов и количество их заявок, включая тех, у кого заявок нет.
-- Ожидается: 11 строк; у клиента 7 (Новиков) заявок 0 — это строка без пары.
-- Виды: 4 (IS NULL через LEFT JOIN), 11 (COUNT), 16 (LEFT JOIN)
SELECT
    c.client_id,
    c.last_name || ' ' || c.first_name AS full_name,
    COUNT(ro.repair_order_id) AS order_count
FROM
    client c
    LEFT JOIN repair_order ro ON ro.client_id = c.client_id
GROUP BY
    c.client_id, c.last_name, c.first_name
ORDER BY
    order_count DESC, c.last_name;


-- 5. IS NULL. У каких заявок до сих пор не назначен исполнитель?
-- Ожидается: заявки 7, 13, 14, 15, 20.
-- Виды: 4 (IS NULL)
SELECT
    ro.repair_order_id,
    ro.received_at,
    ro.request_status_id,
    ro.claimed_defect
FROM
    repair_order ro
WHERE
    ro.assigned_employee_id IS NULL
ORDER BY
    ro.repair_order_id;


-- 6. Вычисляемый столбец. Рассчитайте фактическую длительность ремонта в днях для каждой выданной заявки.
-- Ожидается: 10 строк (выданные заявки: 1,2,3,4,10,11,12,16,18,19).
-- Виды: 5 (вычисляемый столбец с псевдонимом)
SELECT
    ro.repair_order_id,
    ro.received_at::DATE AS received_date,
    ro.issued_at::DATE AS issued_date,
    (ro.issued_at::DATE - ro.received_at::DATE) AS repair_days
FROM
    repair_order ro
WHERE
    ro.issued_at IS NOT NULL
ORDER BY
    repair_days DESC, ro.repair_order_id;


-- 7. COALESCE, SUM. Рассчитайте итоговую стоимость ремонта по каждой заявке, подставив ноль, если платежи не поступали.
-- Ожидается: 21 строка; у заявок без платежей (9, 14, 15, 17, 20, 21) — 0.00.
-- Виды: 7 (COALESCE), 11 (SUM), 16 (LEFT JOIN)
SELECT
    ro.repair_order_id,
    COALESCE(SUM(p.amount), 0) AS total_paid
FROM
    repair_order ro
    LEFT JOIN payment p ON p.repair_order_id = ro.repair_order_id
GROUP BY
    ro.repair_order_id
ORDER BY
    total_paid DESC, ro.repair_order_id;


-- 8. CASE, Вычисляемый столбец. Разделите все заявки на три категории по сроку выполнения.
-- Ожидается: 10 строк (только выданные заявки, у остальных длительность NULL).
-- Виды: 5 (вычисляемый столбец), 6 (CASE)
SELECT
    ro.repair_order_id,
    (ro.issued_at::DATE - ro.received_at::DATE) AS repair_days,
    CASE
        WHEN (ro.issued_at::DATE - ro.received_at::DATE) < 3 THEN 'Срочные'
        WHEN (ro.issued_at::DATE - ro.received_at::DATE) <= 7 THEN 'Стандартные'
        ELSE 'Длительные'
    END AS duration_category
FROM
    repair_order ro
WHERE
    ro.issued_at IS NOT NULL
ORDER BY
    repair_days DESC, ro.repair_order_id;


-- 9. Сортировка по нескольким ключам, LIMIT. Выведите топ-5 самых дорогих запчастей, установленных в ремонтах.
-- Ожидается: 5 строк; первая — дисплейный модуль iPhone 13 за 12500.
-- Виды: 8 (сортировка по нескольким ключам), 9 (LIMIT)
SELECT
    ip.repair_order_id,
    ip.part_id,
    p.name AS part_name,
    ip.price_at_install,
    ip.installed_on
FROM
    installed_part ip
    JOIN part p ON p.part_id = ip.part_id
ORDER BY
    ip.price_at_install DESC, ip.installed_on ASC
LIMIT 5;


-- 10. DISTINCT ON. Для каждого клиента выведите его последнюю (самую свежую) заявку на ремонт.
-- Ожидается: 9 строк (у клиента 7 заявок нет — он не попадает).
-- Виды: 10 (DISTINCT ON)
SELECT DISTINCT ON (ro.client_id)
    ro.client_id,
    c.last_name || ' ' || c.first_name AS client_name,
    ro.repair_order_id,
    ro.received_at
FROM
    repair_order ro
    JOIN client c ON c.client_id = ro.client_id
ORDER BY
    ro.client_id, ro.received_at DESC;


-- БЛОК Б. Группировка и аналитика
-- 11. COUNT, GROUP BY, Оконная функция RANK. Проранжируйте сотрудников по количеству выполненных работ в каждом месяце.
-- Ожидается: несколько строк; в сентябре 2026 лидирует сотрудник 3 (Фёдоров) — 3 работы.
-- Виды: 11 (COUNT), 12 (GROUP BY по месяцу), 14 (оконная функция rank)
SELECT
    e.employee_id,
    e.last_name || ' ' || e.first_name AS employee_name,
    DATE_TRUNC('month', pw.performed_on)::DATE AS work_month,
    COUNT(*) AS work_count,
    RANK() OVER (
        PARTITION BY DATE_TRUNC('month', pw.performed_on)
        ORDER BY COUNT(*) DESC
    ) AS month_rank
FROM
    performed_work pw
    JOIN repair_order ro ON ro.repair_order_id = pw.repair_order_id
    JOIN employee e ON e.employee_id = ro.assigned_employee_id
WHERE
    pw.performed_on >= '01.06.2026'::DATE
    AND pw.performed_on < '01.12.2026'::DATE
GROUP BY
    e.employee_id, e.last_name, e.first_name,
    DATE_TRUNC('month', pw.performed_on)
ORDER BY
    work_month, month_rank, work_count DESC;


-- 12. COUNT, GROUP BY, HAVING. Какие виды работ выполнялись в сентябре и октябре 2026 года чаще трёх раз?
-- Ожидается: 1 строка — «Диагностика» (work_type_id = 1), так как она выполнялась 5 раз.
-- Виды: 11 (COUNT), 12 (GROUP BY), 13 (HAVING)
SELECT
    wt.work_type_id,
    wt.name AS work_name,
    COUNT(*) AS times_done
FROM
    performed_work pw
    JOIN repair_order ro ON ro.repair_order_id = pw.repair_order_id
    JOIN work_type wt ON wt.work_type_id = pw.work_type_id
WHERE
    pw.performed_on >= '01.09.2026'::DATE
    AND pw.performed_on < '01.11.2026'::DATE
GROUP BY
    wt.work_type_id, wt.name
HAVING
    COUNT(*) > 3
ORDER BY
    times_done DESC, wt.name;


-- БЛОК В. Соединения
-- 13. INNER JOIN (≥3 таблиц). Выведите полную информацию по выданным заявкам: номер заявки, ФИО клиента, модель устройства и сумму платежа.
-- Ожидается: 10 строк (выданные заявки: 1,2,3,4,10,11,12,16,18,19).
-- Виды: 7 (COALESCE), 15 (INNER JOIN ≥3 таблиц), 16 (LEFT JOIN)
SELECT
    ro.repair_order_id,
    c.last_name || ' ' || c.first_name AS client_name,
    dm.name AS device_model,
    dt.name AS device_type,
    COALESCE(p.amount, 0) AS payment_amount
FROM
    repair_order ro
    JOIN client c ON c.client_id = ro.client_id
    JOIN device d ON d.device_id = ro.device_id
    JOIN device_model dm ON dm.device_model_id = d.device_model_id
    JOIN device_type dt ON dt.device_type_id = dm.device_type_id
    LEFT JOIN payment p ON p.repair_order_id = ro.repair_order_id
        AND p.purpose = 'окончательный расчёт'
    JOIN request_status rs ON rs.request_status_id = ro.request_status_id
WHERE
    rs.name = 'Выдана'
ORDER BY
    ro.repair_order_id;


-- 14. FULL JOIN. Выведите все типы устройств и все модели, показав даже те типы, к которым пока не привязано ни одной модели.
-- Ожидается: все 5 типов и все 8 моделей; типы без моделей и модели без устройств будут с NULL во второй половине строки.
-- Виды: 17 (FULL JOIN)
SELECT
    dt.device_type_id,
    dt.name AS type_name,
    dm.device_model_id,
    dm.name AS model_name
FROM
    device_type dt
    FULL JOIN device_model dm ON dm.device_type_id = dt.device_type_id
ORDER BY
    dt.device_type_id, dm.device_model_id;


-- 15. Self-join. Найдите все пары гарантийных заявок и их первичных заявок, выведя номера обеих заявок и ФИО клиента.
-- Ожидается: 2 строки — (9 → 1, клиент Петров) и (14 → 11, клиент Иванов).
-- Виды: 18 (соединение таблицы с самой собой)
SELECT
    child.repair_order_id AS warranty_order_id,
    parent.repair_order_id AS primary_order_id,
    c.last_name || ' ' || c.first_name AS client_name,
    child.received_at AS warranty_received_at
FROM
    repair_order child
    JOIN repair_order parent ON parent.repair_order_id = child.primary_order_id
    JOIN client c ON c.client_id = child.client_id
ORDER BY
    child.repair_order_id;

-- БЛОК Г. Подзапросы и операции над множествами
-- 16. Скалярный подзапрос. Какие запчасти стоят дороже, чем средняя цена всех запчастей на складе?
-- Ожидается: несколько строк — позиции с ценой выше среднего (~5000).
-- Виды: 19 (скалярный подзапрос)
SELECT
    p.part_id,
    p.article,
    p.name,
    p.price
FROM
    part p
WHERE
    p.price > (SELECT AVG(price) FROM part)
ORDER BY
    p.price DESC;


-- 17. NOT EXISTS. Найдите запчасти, которые ни разу не были установлены в ремонтах.
-- Ожидается: 1 строка — запчасть 12 (BIOS-TP480, микросхема BIOS), так как она добавлена в справочник, но не списана.
-- Виды: 21 (NOT EXISTS)
SELECT
    p.part_id,
    p.article,
    p.name,
    p.price
FROM
    part p
WHERE
    NOT EXISTS (
        SELECT 1
        FROM installed_part ip
        WHERE ip.part_id = p.part_id
    )
ORDER BY
    p.part_id;


-- 18. Подзапрос в IN. Какие сотрудники принимали оплату по заявкам, где сумма платежа превышала 5000 рублей?
-- Ожидается: сотрудники 1 (Соколова) и 2 (Громов) — оба принимали крупные платежи.
-- Виды: 20 (подзапрос в IN)
SELECT DISTINCT
    e.employee_id,
    e.last_name || ' ' || e.first_name AS employee_name,
    e.specialization
FROM
    employee e
WHERE
    e.employee_id IN (
        SELECT p.employee_id
        FROM payment p
        WHERE p.amount > 5000
    )
ORDER BY
    e.employee_id;


-- 19. CTE (WITH). Используя обобщённое табличное выражение, выведите клиентов, чья общая сумма оплат превышает среднюю.
-- Ожидается: клиенты с крупными платежами — Петров (17500+0), Сидорова (9200) и др.
-- Виды: 19 (скалярный подзапрос), 22 (WITH / CTE)
WITH client_totals AS (
    SELECT
        ro.client_id,
        SUM(p.amount) AS total_paid
    FROM
        repair_order ro
        JOIN payment p ON p.repair_order_id = ro.repair_order_id
    GROUP BY
        ro.client_id
)
SELECT
    ct.client_id,
    c.last_name || ' ' || c.first_name AS client_name,
    ct.total_paid
FROM
    client_totals ct
    JOIN client c ON c.client_id = ct.client_id
WHERE
    ct.total_paid > (SELECT AVG(total_paid) FROM client_totals)
ORDER BY
    ct.total_paid DESC;


-- 20. UNION. Составьте единый список всех дат, когда происходили события в сервисном центре.
-- Ожидается: множество уникальных дат с июня по ноябрь 2026.
-- Виды: 23 (UNION)
SELECT
    received_at::DATE AS event_date,
    'приёмка заявки' AS event_type
FROM
    repair_order
UNION
SELECT
    performed_on,
    'выполнение работы'
FROM
    performed_work
UNION
SELECT
    paid_at::DATE,
    'платёж'
FROM
    payment
ORDER BY
    event_date, event_type;


-- 21. INTERSECT. Какие виды работ были выполнены и в заявках клиента Петрова, и в заявках клиента Смирнова?
-- Ожидается: 1 строка — «Диагностика» (work_type_id = 1), так как это единственная общая работа у клиентов 1 и 10.
-- Виды: 24 (INTERSECT)
SELECT
    wt.work_type_id,
    wt.name AS work_name
FROM
    performed_work pw
    JOIN repair_order ro ON ro.repair_order_id = pw.repair_order_id
    JOIN work_type wt ON wt.work_type_id = pw.work_type_id
WHERE
    ro.client_id = 1 
INTERSECT
SELECT
    wt.work_type_id,
    wt.name
FROM
    performed_work pw
    JOIN repair_order ro ON ro.repair_order_id = pw.repair_order_id
    JOIN work_type wt ON wt.work_type_id = pw.work_type_id
WHERE
    ro.client_id = 10
ORDER BY
    work_type_id;


-- 22. EXCEPT. Какие запчасти были установлены в октябре 2026 года, но не были установлены в сентябре 2026 года?
-- Ожидается: 1 строка — запчасть 11 (Тачскрин Samsung Galaxy S22), установленная только в октябре (заявка 16).
-- Виды: 25 (EXCEPT)
SELECT
    ip.part_id,
    p.name AS part_name
FROM
    installed_part ip
    JOIN part p ON p.part_id = ip.part_id
    JOIN repair_order ro ON ro.repair_order_id = ip.repair_order_id
WHERE
    ro.received_at >= '01.10.2026'::DATE
    AND ro.received_at < '01.11.2026'::DATE
EXCEPT
SELECT
    ip.part_id,
    p.name
FROM
    installed_part ip
    JOIN part p ON p.part_id = ip.part_id
    JOIN repair_order ro ON ro.repair_order_id = ip.repair_order_id
WHERE
    ro.received_at >= '01.09.2026'::DATE
    AND ro.received_at < '01.10.2026'::DATE
ORDER BY
    part_id;


-- Неверный запрос Ловушка №1
SELECT
    e.employee_id,
    e.last_name || ' ' || e.first_name AS employee_name
FROM
    employee e
WHERE
    e.employee_id NOT IN (
        SELECT assigned_employee_id
        FROM repair_order
    )
ORDER BY
    e.employee_id;

-- Верный запрос Ловушка №1
SELECT
    e.employee_id,
    e.last_name || ' ' || e.first_name AS employee_name
FROM
    employee e
WHERE
    NOT EXISTS (
        SELECT 1
        FROM repair_order ro
        WHERE ro.assigned_employee_id = e.employee_id
    )
ORDER BY
    e.employee_id;

-- Неверный запрос Ловушка №2
SELECT
    c.client_id,
    c.last_name || ' ' || c.first_name AS client_name,
    COALESCE(SUM(p.amount), 0) AS total_paid
FROM
    client c
    LEFT JOIN repair_order ro ON ro.client_id = c.client_id
    LEFT JOIN payment p ON p.repair_order_id = ro.repair_order_id
WHERE
    p.paid_at >= '01.10.2026'::DATE
    AND p.paid_at < '01.11.2026'::DATE
GROUP BY
    c.client_id, c.last_name, c.first_name
ORDER BY
    total_paid DESC;

-- Верный запрос Ловушка №2
SELECT
    c.client_id,
    c.last_name || ' ' || c.first_name AS client_name,
    COALESCE(SUM(p.amount), 0) AS total_paid
FROM
    client c
    LEFT JOIN repair_order ro ON ro.client_id = c.client_id
    LEFT JOIN payment p ON p.repair_order_id = ro.repair_order_id
        AND p.paid_at >= '01.10.2026'::DATE
        AND p.paid_at < '01.11.2026'::DATE
GROUP BY
    c.client_id, c.last_name, c.first_name
ORDER BY
    total_paid DESC;