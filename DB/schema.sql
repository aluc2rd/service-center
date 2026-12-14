-- ============================================================================
-- Лабораторная работа 2 (курс «Базы данных»). Шаг 6. Скрипт создания схемы
-- ============================================================================
-- ФИО:    Иванов Иван Иванович            <-- заменить перед сдачей
-- Группа: ИС-21                           <-- заменить перед сдачей
-- Предметная область: сервисный центр по ремонту цифровой техники
-- СУБД: PostgreSQL 16 (скрипт совместим с PostgreSQL 15-18)
--
-- Схема: 12 таблиц, 14 внешних ключей, 20 именованных CHECK, 7 UNIQUE,
--        2 составных первичных ключа, 10 суррогатных IDENTITY-ключей,
--        12 индексов на внешние ключи.
--
-- Скрипт повторно запускаем: в начале все таблицы удаляются CASCADE.
-- Весь скрипт выполняется в одной транзакции BEGIN ... COMMIT: при ошибке
-- не останется наполовину созданной схемы.
-- Порядок создания: справочники и родительские таблицы -> дочерние.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 0. Удаление ранее созданных таблиц (первыми перечислены дочерние)
-- ----------------------------------------------------------------------------

DROP TABLE IF EXISTS refund,
                     payment,
                     installed_part,
                     performed_work,
                     repair_order,
                     part,
                     work_type,
                     request_status,
                     employee,
                     client,
                     device,
                     device_model,
                     device_type CASCADE;

-- ----------------------------------------------------------------------------
-- 1. Справочники и родительские таблицы
-- ----------------------------------------------------------------------------

-- 1.1. Тип устройства
CREATE TABLE device_type
(
    device_type_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name           text    NOT NULL,

    CONSTRAINT device_type_name_key UNIQUE (name)
);

-- 1.2. Модель устройства (дочерняя к типу)
CREATE TABLE device_model
(
    device_model_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    device_type_id  integer NOT NULL,
    name            text    NOT NULL,
    manufacturer    text    NOT NULL,
    released_year   integer,

    CONSTRAINT device_model_released_year_check CHECK (released_year >= 1990),
    CONSTRAINT device_model_device_type_id_fkey FOREIGN KEY (device_type_id)
        REFERENCES device_type (device_type_id) ON DELETE RESTRICT
);

-- 1.3. Устройство (дочерняя к модели)
CREATE TABLE device
(
    device_id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    serial_number   text,
    device_model_id integer NOT NULL,
    produced_year   integer,
    note            text,

    -- UNIQUE допускает NULL: политика NULLS DISTINCT (по умолчанию) —
    -- устройств без читаемого серийного номера может быть несколько
    CONSTRAINT device_serial_number_key UNIQUE (serial_number),
    CONSTRAINT device_produced_year_check CHECK (produced_year >= 1990),
    CONSTRAINT device_device_model_id_fkey FOREIGN KEY (device_model_id)
        REFERENCES device_model (device_model_id) ON DELETE RESTRICT
);

-- 1.4. Клиент
CREATE TABLE client
(
    client_id     integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email         text         NOT NULL,
    last_name     text         NOT NULL,
    first_name    text         NOT NULL,
    middle_name   text,
    phone         text         NOT NULL,
    registered_at timestamptz  NOT NULL DEFAULT now(),
    city          text         NOT NULL,

    CONSTRAINT client_email_key UNIQUE (email),
    CONSTRAINT client_phone_check CHECK (phone ~ '^\+7[0-9]{10}$')
);

-- 1.5. Сотрудник
CREATE TABLE employee
(
    employee_id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tab_number      text    NOT NULL,
    last_name       text    NOT NULL,
    first_name      text    NOT NULL,
    specialization  text,
    phone           text,
    hired_on        date    NOT NULL,
    is_active       boolean NOT NULL DEFAULT true,

    CONSTRAINT employee_tab_number_key UNIQUE (tab_number),
    CONSTRAINT employee_phone_check CHECK (phone ~ '^\+7[0-9]{10}$')
);

-- 1.6. Статус заявки
CREATE TABLE request_status
(
    request_status_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name              text    NOT NULL,

    CONSTRAINT request_status_name_key UNIQUE (name)
);

-- 1.7. Вид работы (прейскурант)
CREATE TABLE work_type
(
    work_type_id  integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          text          NOT NULL,
    norm_hours    numeric(4,2)  NOT NULL,
    price         numeric(10,2) NOT NULL,
    warranty_days integer       NOT NULL DEFAULT 90,

    CONSTRAINT work_type_name_key UNIQUE (name),
    CONSTRAINT work_type_norm_hours_check CHECK (norm_hours > 0),
    CONSTRAINT work_type_price_check CHECK (price >= 0),
    CONSTRAINT work_type_warranty_days_check CHECK (warranty_days >= 0)
);

-- 1.8. Запчасть (складской справочник)
CREATE TABLE part
(
    part_id              integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    article              text          NOT NULL,
    name                 text          NOT NULL,
    price                numeric(10,2) NOT NULL,
    stock_qty            integer       NOT NULL DEFAULT 0,
    inventory_checked_on date,
    warranty_days        integer       NOT NULL DEFAULT 30,

    CONSTRAINT part_article_key UNIQUE (article),
    CONSTRAINT part_price_check CHECK (price >= 0),
    CONSTRAINT part_stock_qty_check CHECK (stock_qty >= 0),
    CONSTRAINT part_warranty_days_check CHECK (warranty_days >= 0)
);

-- ----------------------------------------------------------------------------
-- 2. Ядро схемы: заявка на ремонт (таблица «order» не используется —
--    зарезервированное слово обойдено именем repair_order)
-- ----------------------------------------------------------------------------

CREATE TABLE repair_order
(
    repair_order_id      integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    client_id            integer     NOT NULL,
    device_id            integer     NOT NULL,
    request_status_id    integer     NOT NULL,
    accepted_employee_id integer     NOT NULL,
    assigned_employee_id integer,           -- исполнитель: «ноль или один»
    primary_order_id     integer,           -- рекурсия: гарантийное обращение
    received_at          timestamptz NOT NULL DEFAULT now(),
    submission_method    text        NOT NULL,
    claimed_defect       text        NOT NULL,
    intake_condition     text,
    diagnostics_result   text,
    planned_ready_on     date,
    issued_at            timestamptz,
    deleted_at           timestamptz,        -- soft delete: строка остаётся в БД

    CONSTRAINT repair_order_submission_method_check
        CHECK (submission_method IN ('онлайн', 'в пункте', 'курьер')),
    -- CHECK уровня таблицы: выдача не может состояться раньше приёмки
    CONSTRAINT repair_order_issued_after_received_check
        CHECK (issued_at IS NULL OR issued_at > received_at),
    -- CHECK уровня таблицы: плановая дата выдачи не раньше дня приёмки
    CONSTRAINT repair_order_planned_not_earlier_check
        CHECK (planned_ready_on IS NULL OR planned_ready_on >= received_at::date),

    CONSTRAINT repair_order_client_id_fkey FOREIGN KEY (client_id)
        REFERENCES client (client_id) ON DELETE RESTRICT,
    CONSTRAINT repair_order_device_id_fkey FOREIGN KEY (device_id)
        REFERENCES device (device_id) ON DELETE RESTRICT,
    CONSTRAINT repair_order_request_status_id_fkey FOREIGN KEY (request_status_id)
        REFERENCES request_status (request_status_id) ON DELETE RESTRICT,
    CONSTRAINT repair_order_accepted_employee_id_fkey FOREIGN KEY (accepted_employee_id)
        REFERENCES employee (employee_id) ON DELETE RESTRICT,
    CONSTRAINT repair_order_assigned_employee_id_fkey FOREIGN KEY (assigned_employee_id)
        REFERENCES employee (employee_id) ON DELETE SET NULL,
    CONSTRAINT repair_order_primary_order_id_fkey FOREIGN KEY (primary_order_id)
        REFERENCES repair_order (repair_order_id) ON DELETE SET NULL
);

-- ----------------------------------------------------------------------------
-- 3. Связующие таблицы и события (дочерние к заявке)
-- ----------------------------------------------------------------------------

-- 3.1. Выполненная работа: составной PK из двух внешних ключей (пометка PK,FK)
CREATE TABLE performed_work
(
    repair_order_id integer       NOT NULL,
    work_type_id    integer       NOT NULL,
    performed_on    date          NOT NULL,
    actual_hours    numeric(4,2),
    price_at_work   numeric(10,2) NOT NULL,
    note            text,
    warranty_days   integer       NOT NULL DEFAULT 0,
    warranty_until  date,
    warranty_voided boolean       NOT NULL DEFAULT false,

    CONSTRAINT performed_work_pkey PRIMARY KEY (repair_order_id, work_type_id),
    CONSTRAINT performed_work_actual_hours_check CHECK (actual_hours > 0),
    CONSTRAINT performed_work_price_at_work_check CHECK (price_at_work >= 0),
    CONSTRAINT performed_work_warranty_days_check CHECK (warranty_days >= 0),

    -- часть целого: строка работы не существует без заявки
    CONSTRAINT performed_work_repair_order_id_fkey FOREIGN KEY (repair_order_id)
        REFERENCES repair_order (repair_order_id) ON DELETE CASCADE,
    CONSTRAINT performed_work_work_type_id_fkey FOREIGN KEY (work_type_id)
        REFERENCES work_type (work_type_id) ON DELETE RESTRICT
);

-- 3.2. Установленная запчасть: составной PK из двух внешних ключей (PK,FK)
CREATE TABLE installed_part
(
    repair_order_id integer       NOT NULL,
    part_id         integer       NOT NULL,
    qty             integer       NOT NULL,
    price_at_install numeric(10,2) NOT NULL,
    installed_on    date          NOT NULL,
    warranty_days   integer       NOT NULL DEFAULT 0,
    warranty_until  date,
    warranty_voided boolean       NOT NULL DEFAULT false,

    CONSTRAINT installed_part_pkey PRIMARY KEY (repair_order_id, part_id),
    CONSTRAINT installed_part_qty_check CHECK (qty > 0),
    CONSTRAINT installed_part_price_at_install_check CHECK (price_at_install >= 0),
    CONSTRAINT installed_part_warranty_days_check CHECK (warranty_days >= 0),

    -- часть целого: строка списания не существует без заявки
    CONSTRAINT installed_part_repair_order_id_fkey FOREIGN KEY (repair_order_id)
        REFERENCES repair_order (repair_order_id) ON DELETE CASCADE,
    CONSTRAINT installed_part_part_id_fkey FOREIGN KEY (part_id)
        REFERENCES part (part_id) ON DELETE RESTRICT
);

-- 3.3. Платёж: событие в контексте заявки
CREATE TABLE payment
(
    payment_id      integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    repair_order_id integer       NOT NULL,
    employee_id     integer       NOT NULL,
    paid_at         timestamptz   NOT NULL DEFAULT now(),
    amount          numeric(10,2) NOT NULL,
    payment_method  text          NOT NULL,
    purpose         text          NOT NULL,

    CONSTRAINT payment_amount_check CHECK (amount > 0),
    CONSTRAINT payment_payment_method_check
        CHECK (payment_method IN ('наличные', 'карта', 'перевод')),
    CONSTRAINT payment_purpose_check
        CHECK (purpose IN ('предоплата', 'окончательный расчёт')),

    -- часть целого: платёж существует только в контексте заявки
    CONSTRAINT payment_repair_order_id_fkey FOREIGN KEY (repair_order_id)
        REFERENCES repair_order (repair_order_id) ON DELETE CASCADE,
    CONSTRAINT payment_employee_id_fkey FOREIGN KEY (employee_id)
        REFERENCES employee (employee_id) ON DELETE RESTRICT
);

-- 3.4. Возврат средств: отдельное финансовое событие, не уменьшающее payment.
-- Нужен, когда после изменения работ/запчастей предоплата стала больше итога.
CREATE TABLE refund
(
    refund_id       integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    repair_order_id integer       NOT NULL,
    employee_id     integer       NOT NULL,
    refunded_at     timestamptz   NOT NULL DEFAULT now(),
    amount          numeric(10,2) NOT NULL,
    refund_method   text          NOT NULL,

    CONSTRAINT refund_amount_check CHECK (amount > 0),
    CONSTRAINT refund_method_check
        CHECK (refund_method IN ('наличные', 'карта', 'перевод')),

    CONSTRAINT refund_repair_order_id_fkey FOREIGN KEY (repair_order_id)
        REFERENCES repair_order (repair_order_id) ON DELETE CASCADE,
    CONSTRAINT refund_employee_id_fkey FOREIGN KEY (employee_id)
        REFERENCES employee (employee_id) ON DELETE RESTRICT
);

-- ----------------------------------------------------------------------------
-- 4. Индексы на внешние ключи
--    PostgreSQL не создаёт индекс под FK автоматически. Индексы объявлены для
--    всех FK, кроме performed_work.repair_order_id и installed_part.repair_order_id:
--    они являются первым столбцом составного первичного ключа, и его B-tree уже
--    обслуживает поиск по этому префиксу.
-- ----------------------------------------------------------------------------

CREATE INDEX device_model_device_type_id_idx        ON device_model   (device_type_id);
CREATE INDEX device_device_model_id_idx             ON device         (device_model_id);
CREATE INDEX repair_order_client_id_idx             ON repair_order   (client_id);
CREATE INDEX repair_order_device_id_idx             ON repair_order   (device_id);
CREATE INDEX repair_order_request_status_id_idx     ON repair_order   (request_status_id);
CREATE INDEX repair_order_accepted_employee_id_idx  ON repair_order   (accepted_employee_id);
CREATE INDEX repair_order_assigned_employee_id_idx  ON repair_order   (assigned_employee_id);
CREATE INDEX repair_order_primary_order_id_idx      ON repair_order   (primary_order_id);
CREATE INDEX repair_order_deleted_at_idx             ON repair_order   (deleted_at);
CREATE INDEX performed_work_work_type_id_idx        ON performed_work (work_type_id);
CREATE INDEX installed_part_part_id_idx             ON installed_part (part_id);
CREATE INDEX payment_repair_order_id_idx            ON payment        (repair_order_id);
CREATE INDEX payment_employee_id_idx                ON payment        (employee_id);
CREATE INDEX refund_repair_order_id_idx             ON refund         (repair_order_id);
CREATE INDEX refund_employee_id_idx                 ON refund         (employee_id);

-- ----------------------------------------------------------------------------
-- 5. Комментарии: русские названия сущностей и атрибутов логической модели —
--    связь между диаграммой и базой видна прямо в базе данных
-- ----------------------------------------------------------------------------

COMMENT ON TABLE device_type    IS 'Тип устройства (справочник)';
COMMENT ON TABLE device_model   IS 'Модель устройства (справочник)';
COMMENT ON TABLE device         IS 'Устройство';
COMMENT ON TABLE client         IS 'Клиент';
COMMENT ON TABLE employee       IS 'Сотрудник';
COMMENT ON TABLE request_status IS 'Статус заявки (справочник)';
COMMENT ON TABLE work_type      IS 'Вид работы (прейскурант)';
COMMENT ON TABLE part           IS 'Запчасть (складской справочник)';
COMMENT ON TABLE repair_order   IS 'Заявка на ремонт';
COMMENT ON TABLE performed_work IS 'Выполненная работа (связующая: заявка — вид работы)';
COMMENT ON TABLE installed_part IS 'Установленная запчасть (связующая: заявка — запчасть)';
COMMENT ON TABLE payment        IS 'Платёж';

COMMENT ON COLUMN device_type.device_type_id IS 'Код типа';
COMMENT ON COLUMN device_type.name           IS 'Наименование типа';

COMMENT ON COLUMN device_model.device_model_id IS 'Код модели';
COMMENT ON COLUMN device_model.device_type_id  IS 'Код типа';
COMMENT ON COLUMN device_model.name            IS 'Наименование модели';
COMMENT ON COLUMN device_model.manufacturer    IS 'Производитель';
COMMENT ON COLUMN device_model.released_year   IS 'Год начала выпуска';

COMMENT ON COLUMN device.device_id       IS 'ID устройства';
COMMENT ON COLUMN device.serial_number  IS 'Серийный номер (NULL — номер не читается)';
COMMENT ON COLUMN device.device_model_id IS 'Код модели';
COMMENT ON COLUMN device.produced_year  IS 'Год выпуска';
COMMENT ON COLUMN device.note           IS 'Примечание';

COMMENT ON COLUMN client.client_id     IS 'ID клиента';
COMMENT ON COLUMN client.email         IS 'Электронная почта (уникальная, логин кабинета)';
COMMENT ON COLUMN client.last_name     IS 'Фамилия';
COMMENT ON COLUMN client.first_name    IS 'Имя';
COMMENT ON COLUMN client.middle_name   IS 'Отчество';
COMMENT ON COLUMN client.phone         IS 'Телефон в формате +7XXXXXXXXXX';
COMMENT ON COLUMN client.registered_at IS 'Дата и время регистрации';
COMMENT ON COLUMN client.city          IS 'Город';

COMMENT ON COLUMN employee.employee_id    IS 'ID сотрудника';
COMMENT ON COLUMN employee.tab_number     IS 'Табельный номер';
COMMENT ON COLUMN employee.last_name      IS 'Фамилия';
COMMENT ON COLUMN employee.first_name     IS 'Имя';
COMMENT ON COLUMN employee.specialization IS 'Специализация (NULL — универсальный мастер)';
COMMENT ON COLUMN employee.phone          IS 'Телефон в формате +7XXXXXXXXXX';
COMMENT ON COLUMN employee.hired_on       IS 'Дата приёма на работу';
COMMENT ON COLUMN employee.is_active      IS 'Работает ли сейчас';

COMMENT ON COLUMN request_status.request_status_id IS 'Код статуса';
COMMENT ON COLUMN request_status.name             IS 'Наименование статуса';

COMMENT ON COLUMN work_type.work_type_id  IS 'Код вида работы';
COMMENT ON COLUMN work_type.name          IS 'Наименование работы';
COMMENT ON COLUMN work_type.norm_hours    IS 'Норматив времени, ч';
COMMENT ON COLUMN work_type.price         IS 'Цена работы актуальная';
COMMENT ON COLUMN work_type.warranty_days IS 'Гарантийный срок по политике, дней';

COMMENT ON COLUMN part.part_id              IS 'ID запчасти';
COMMENT ON COLUMN part.article              IS 'Артикул';
COMMENT ON COLUMN part.name                 IS 'Наименование';
COMMENT ON COLUMN part.price                IS 'Цена для клиента';
COMMENT ON COLUMN part.stock_qty            IS 'Остаток на складе';
COMMENT ON COLUMN part.inventory_checked_on IS 'Дата последней инвентаризации';
COMMENT ON COLUMN part.warranty_days        IS 'Гарантийный срок по политике, дней';

COMMENT ON COLUMN repair_order.repair_order_id      IS 'Номер заявки';
COMMENT ON COLUMN repair_order.client_id            IS 'ID клиента';
COMMENT ON COLUMN repair_order.device_id            IS 'ID устройства';
COMMENT ON COLUMN repair_order.request_status_id    IS 'Код статуса';
COMMENT ON COLUMN repair_order.accepted_employee_id IS 'ID принявшего сотрудника';
COMMENT ON COLUMN repair_order.assigned_employee_id IS 'ID исполнителя (NULL — не назначен)';
COMMENT ON COLUMN repair_order.primary_order_id     IS 'Номер первичной заявки (NULL — обращение первичное)';
COMMENT ON COLUMN repair_order.received_at          IS 'Дата и время приёмки';
COMMENT ON COLUMN repair_order.submission_method    IS 'Способ подачи заявки';
COMMENT ON COLUMN repair_order.claimed_defect       IS 'Заявленная неисправность';
COMMENT ON COLUMN repair_order.intake_condition     IS 'Состояние и комплектность при приёмке';
COMMENT ON COLUMN repair_order.diagnostics_result   IS 'Результаты диагностики';
COMMENT ON COLUMN repair_order.planned_ready_on     IS 'Плановая дата выдачи';
COMMENT ON COLUMN repair_order.issued_at            IS 'Фактическая дата и время выдачи';
COMMENT ON COLUMN repair_order.deleted_at           IS 'Дата soft delete; NULL — заявка активна';

COMMENT ON COLUMN performed_work.repair_order_id IS 'Номер заявки (часть составного PK)';
COMMENT ON COLUMN performed_work.work_type_id    IS 'Код вида работы (часть составного PK)';
COMMENT ON COLUMN performed_work.performed_on    IS 'Дата выполнения';
COMMENT ON COLUMN performed_work.actual_hours    IS 'Фактическая длительность, ч';
COMMENT ON COLUMN performed_work.price_at_work   IS 'Цена на момент выполнения';
COMMENT ON COLUMN performed_work.warranty_voided  IS 'Гарантия по работе аннулирована по вине потребителя';
COMMENT ON COLUMN performed_work.note            IS 'Комментарий';

COMMENT ON COLUMN installed_part.repair_order_id  IS 'Номер заявки (часть составного PK)';
COMMENT ON COLUMN installed_part.part_id         IS 'ID запчасти (часть составного PK)';
COMMENT ON COLUMN installed_part.qty             IS 'Количество';
COMMENT ON COLUMN installed_part.price_at_install IS 'Цена на момент установки';
COMMENT ON COLUMN installed_part.installed_on    IS 'Дата установки';
COMMENT ON COLUMN installed_part.warranty_voided IS 'Гарантия по детали аннулирована по вине потребителя';

COMMENT ON COLUMN payment.payment_id      IS 'ID платежа';
COMMENT ON COLUMN payment.repair_order_id IS 'Номер заявки';
COMMENT ON COLUMN payment.employee_id     IS 'ID сотрудника, принявшего оплату';
COMMENT ON COLUMN payment.paid_at         IS 'Дата и время платежа';
COMMENT ON COLUMN payment.amount          IS 'Сумма платежа';
COMMENT ON COLUMN payment.payment_method  IS 'Способ оплаты';
COMMENT ON COLUMN payment.purpose         IS 'Назначение платежа';

COMMENT ON TABLE refund IS 'Возврат средств по заявке';
COMMENT ON COLUMN refund.refund_id       IS 'ID возврата';
COMMENT ON COLUMN refund.repair_order_id IS 'Номер заявки';
COMMENT ON COLUMN refund.employee_id     IS 'Сотрудник, оформивший возврат';
COMMENT ON COLUMN refund.refunded_at     IS 'Дата и время возврата';
COMMENT ON COLUMN refund.amount          IS 'Сумма возврата';
COMMENT ON COLUMN refund.refund_method   IS 'Способ возврата';

COMMIT;
