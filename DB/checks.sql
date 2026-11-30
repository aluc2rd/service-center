-- ============================================================================
-- Лабораторная работа 2 (курс «Базы данных»). Шаг 8. Проверка ограничений
-- ============================================================================
-- ФИО:    Иванов Иван Иванович            <-- заменить перед сдачей
-- Группа: ИС-21                           <-- заменить перед сдачей
-- Предметная область: сервисный центр по ремонту цифровой техники
-- СУБД: PostgreSQL 16
--
-- Скрипт выполняется ПОСЛЕ schema.sql, data.sql и alter.sql (цепочка:
-- schema -> data -> alter -> checks) и демонстрирует срабатывание каждого
-- вида ограничений: PK, NOT NULL, UNIQUE, CHECK столбца, CHECK таблицы,
-- FK (вставка), FK RESTRICT (удаление родителя), ON DELETE CASCADE и
-- ON DELETE SET NULL.
--
-- ВАЖНО: скрипт выполняется БЕЗ общей внешней транзакции. В psql по
-- умолчанию действует autocommit: каждая команда — отдельная транзакция,
-- ошибочная команда откатывается сама, а следующая выполняется. Если
-- обернуть всё в BEGIN, первая же ошибка переведёт транзакцию в состояние
-- aborted, и все последующие команды будут отклонены с «current transaction
-- is aborted». Собственные BEGIN ... ROLLBACK используются ТОЛЬКО в двух
-- демо-проверках действий ON DELETE (проверки 8 и 9): удаления в них
-- откатываются, данные остаются нетронутыми.
--
-- Дисциплина конструирования: каждая нарушающая команда идеальна во всём,
-- кроме одного демонстрируемого нарушения (валидный телефон, корректные
-- даты, описание дефекта >= 30 символов — после alter.sql действует
-- repair_order_claimed_defect_len_check; столбец уже переименован в
-- stock_checked_on). Иначе сработало бы не то ограничение.
--
-- Состав: только INSERT (проверки 1-6), DELETE в демонстрациях действий
-- ON DELETE (проверки 7-9) и SELECT count(*) внутри этих демонстраций.
-- UPDATE нет и не должно быть: нарушение CHECK демонстрируется вставкой
-- новой строки, а не порчей существующей.
--
-- Скрипт повторяем: все нарушающие команды откатываются autocommit-ом,
-- демо-удаления — явным ROLLBACK, поэтому два прогона подряд дают
-- идентичный результат и не изменяют данные (итог — те же 121 строка).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Проверка 1. Первичный ключ (составной): performed_work_pkey.
-- Пара (заявка 1, вид работы 1) уже существует в данных — повтор той же
-- пары нарушает составной PK связующей таблицы.
-- Ожидаемая ошибка: duplicate key value violates unique constraint
--                   "performed_work_pkey"
-- ----------------------------------------------------------------------------
INSERT INTO performed_work (repair_order_id, work_type_id, performed_on, price_at_work)
VALUES (1, 1, DATE '2026-09-20', 1500.00);

-- ----------------------------------------------------------------------------
-- Проверка 2. NOT NULL: repair_order.client_id.
-- Не перечислен ровно один обязательный столбец (client_id); остальные
-- NOT NULL-столбцы заполнены, received_at получает DEFAULT now().
-- В PG 16 сообщение о нарушении NOT NULL не содержит имени ограничения:
-- обязательность задана определением столбца, а не именованным CHECK.
-- Ожидаемая ошибка: null value in column "client_id" of relation
--                   "repair_order" violates not-null constraint
-- ----------------------------------------------------------------------------
INSERT INTO repair_order (device_id, request_status_id, accepted_employee_id,
                          submission_method, claimed_defect)
VALUES (1, 1, 1, 'в пункте', 'Устройство не включается после падения на пол');

-- ----------------------------------------------------------------------------
-- Проверка 3. UNIQUE: client_email_key.
-- Почта a.petrov@mail.ru занята клиентом 1 (Петров); второй клиент с той же
-- почтой невозможен — email является логином личного кабинета.
-- Телефон и остальные столбцы валидны: нарушается только UNIQUE.
-- Ожидаемая ошибка: duplicate key value violates unique constraint
--                   "client_email_key"
-- ----------------------------------------------------------------------------
INSERT INTO client (email, last_name, first_name, phone, city)
VALUES ('a.petrov@mail.ru', 'Петров', 'Алексей', '+79211234567', 'Санкт-Петербург');

-- ----------------------------------------------------------------------------
-- Проверка 4. CHECK уровня столбца: part_stock_qty_check (stock_qty >= 0).
-- Складской остаток не может быть отрицательным. Артикул NEG-DEMO-1 свободен,
-- цена корректна, warranty_days получает новый DEFAULT 36 (после alter.sql).
-- Ожидаемая ошибка: new row for relation "part" violates check constraint
--                   "part_stock_qty_check"
-- ----------------------------------------------------------------------------
INSERT INTO part (article, name, price, stock_qty)
VALUES ('NEG-DEMO-1', 'Демонстрационная позиция', 100.00, -5);

-- ----------------------------------------------------------------------------
-- Проверка 5. CHECK уровня таблицы: repair_order_issued_after_received_check
-- (issued_at IS NULL OR issued_at > received_at).
-- Ограничение сравнивает ДВА столбца строки, поэтому объявлено на уровне
-- таблицы: выдача 09:00 раньше приёмки 10:00 того же дня невозможна.
-- Описание дефекта — 45 символов (>= 30): новое ограничение длины из
-- alter.sql не мешает демонстрации.
-- Ожидаемая ошибка: new row for relation "repair_order" violates check
--                   constraint "repair_order_issued_after_received_check"
-- ----------------------------------------------------------------------------
INSERT INTO repair_order (client_id, device_id, request_status_id, accepted_employee_id,
                          received_at, submission_method, claimed_defect, issued_at)
VALUES (1, 1, 5, 1, '2026-09-20 10:00+03', 'в пункте',
        'Устройство не включается после падения на пол', '2026-09-20 09:00+03');

-- ----------------------------------------------------------------------------
-- Проверка 6. Внешний ключ при вставке: payment_repair_order_id_fkey.
-- Платёж ссылается на заявку 9999, которой не существует: платёж возможен
-- только в контексте реальной заявки (ON DELETE CASCADE, но здесь нарушение
-- возникает уже при INSERT). Способ оплаты и назначение — из допустимых
-- перечней, сумма положительна: нарушается только FK.
-- Ожидаемая ошибка: insert or update on table "payment" violates foreign key
--                   constraint "payment_repair_order_id_fkey"
-- ----------------------------------------------------------------------------
INSERT INTO payment (repair_order_id, employee_id, amount, payment_method, purpose)
VALUES (9999, 1, 1000.00, 'карта', 'предоплата');

-- ----------------------------------------------------------------------------
-- Проверка 7. Внешний ключ при удалении родителя: ON DELETE RESTRICT.
-- У клиента 1 (Петров) есть заявки — repair_order_client_id_fkey запрещает
-- удаление: история ремонтов не может потерять владельца. Команда DELETE
-- здесь допустима: это демонстрация действия ON DELETE.
-- Ожидаемая ошибка: update or delete on table "client" violates foreign key
--                   constraint "repair_order_client_id_fkey" on table
--                   "repair_order"
-- ----------------------------------------------------------------------------
DELETE FROM client WHERE client_id = 1;

-- ----------------------------------------------------------------------------
-- Проверка 8. Демонстрация ON DELETE CASCADE (в транзакции с откатом).
-- Удаление заявки 1 каскадно удаляет её состав: 2 выполненные работы,
-- 2 установленные запчасти, 1 платёж. Одновременно срабатывает SET NULL
-- у рекурсивного FK: заявка 9 (гарантийное повторное обращение по заявке 1)
-- теряет ссылку на первичную заявку.
-- Ожидаемые числа: performed_work 21 -> 19, installed_part 11 -> 9,
-- payment 11 -> 10, ссылки primary_order_id = 1: 1 -> 0; после ROLLBACK
-- всё возвращается (15 / 21 / 11 / 11 / 1).
-- ----------------------------------------------------------------------------
BEGIN;

SELECT count(*) AS performed_work_before FROM performed_work;   -- 21
SELECT count(*) AS installed_part_before FROM installed_part;   -- 11
SELECT count(*) AS payment_before        FROM payment;          -- 11
SELECT count(*) AS primary_refs_before   FROM repair_order
 WHERE primary_order_id = 1;                                    -- 1 (заявка 9)

DELETE FROM repair_order WHERE repair_order_id = 1;             -- CASCADE + SET NULL

SELECT count(*) AS performed_work_after  FROM performed_work;   -- 19
SELECT count(*) AS installed_part_after  FROM installed_part;   -- 9
SELECT count(*) AS payment_after         FROM payment;          -- 10
SELECT count(*) AS primary_refs_after    FROM repair_order
 WHERE primary_order_id = 1;                                    -- 0
SELECT count(*) AS repair_order_after    FROM repair_order;     -- 14

ROLLBACK;

SELECT count(*) AS performed_work_restored FROM performed_work; -- 21
SELECT count(*) AS repair_order_restored   FROM repair_order;   -- 15

-- ----------------------------------------------------------------------------
-- Проверка 9. Демонстрация ON DELETE SET NULL (в транзакции с откатом).
-- Сотрудник 4 (Лапин) уволен (is_active = false) и назначен исполнителем
-- в заявках 3 и 11; принявшим ни в одной заявке не значится и платежей не
-- проводил — RESTRICT-ссылок на него нет, удаление допустимо. Заявки
-- сохраняются, но исполнитель обнуляется: заявка не может исчезнуть из-за
-- увольнения мастера.
-- Ожидаемые числа: заявок с исполнителем 4: 2 -> 0;
-- заявок без исполнителя: 4 -> 6; после ROLLBACK — снова 2 и 4,
-- сотрудников снова 6.
-- ----------------------------------------------------------------------------
BEGIN;

SELECT count(*) AS assigned_emp4_before FROM repair_order
 WHERE assigned_employee_id = 4;                                -- 2
SELECT count(*) AS unassigned_before    FROM repair_order
 WHERE assigned_employee_id IS NULL;                            -- 4
SELECT count(*) AS employees_before     FROM employee;          -- 6

DELETE FROM employee WHERE employee_id = 4;                     -- SET NULL

SELECT count(*) AS assigned_emp4_after  FROM repair_order
 WHERE assigned_employee_id = 4;                                -- 0
SELECT count(*) AS unassigned_after     FROM repair_order
 WHERE assigned_employee_id IS NULL;                            -- 6
SELECT count(*) AS employees_after      FROM employee;          -- 5

ROLLBACK;

SELECT count(*) AS assigned_emp4_restored FROM repair_order
 WHERE assigned_employee_id = 4;                                -- 2
SELECT count(*) AS employees_restored     FROM employee;        -- 6

-- ============================================================================
-- Итог: проверки 1-7 завершились ожидаемыми ошибками (autocommit откатил
-- каждую команду), проверки 8-9 откатаны явно (ROLLBACK). Данные не
-- изменены: 12 таблиц, 121 строка — скрипт можно выполнять повторно.
-- ============================================================================
