-- Демонстрационная БД для локального запуска без «боевой» базы.
-- Схема соответствует ТЗ (ЛР №3) + несколько строк данных, чтобы API было что отдавать.
--
--   psql -U postgres -d service_center -f sql/demo.sql
--
-- Для сдачи ЛР используйте свою схему и свои данные; этот файл — только для проверки.

CREATE TABLE device_type (
    device_type_id serial PRIMARY KEY,
    name text NOT NULL UNIQUE
);

CREATE TABLE device_model (
    device_model_id serial PRIMARY KEY,
    device_type_id integer NOT NULL REFERENCES device_type (device_type_id),
    name text NOT NULL,
    manufacturer text NOT NULL,
    released_year integer NOT NULL,
    UNIQUE (name, manufacturer)
);

CREATE TABLE request_status (
    request_status_id serial PRIMARY KEY,
    name text NOT NULL UNIQUE
);

CREATE TABLE work_type (
    work_type_id serial PRIMARY KEY,
    name text NOT NULL UNIQUE,
    norm_hours numeric(4, 2) NOT NULL,
    price numeric(10, 2) NOT NULL,
    warranty_days integer NOT NULL
);

CREATE TABLE part (
    part_id serial PRIMARY KEY,
    article text NOT NULL UNIQUE,
    name text NOT NULL,
    price numeric(10, 2) NOT NULL,
    stock_qty integer NOT NULL,
    stock_checked_on date NOT NULL,
    warranty_days integer NOT NULL
);

CREATE TABLE employee (
    employee_id serial PRIMARY KEY,
    tab_number text NOT NULL UNIQUE,
    last_name text NOT NULL,
    first_name text NOT NULL,
    specialization text NOT NULL,
    phone text NOT NULL,
    hired_on date NOT NULL,
    is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE client (
    client_id serial PRIMARY KEY,
    email text NOT NULL UNIQUE,
    last_name text NOT NULL,
    first_name text NOT NULL,
    middle_name text,
    phone text NOT NULL,
    registered_at timestamptz NOT NULL DEFAULT now(),
    city text NOT NULL
);

CREATE TABLE device (
    device_id serial PRIMARY KEY,
    serial_number text UNIQUE,
    device_model_id integer NOT NULL REFERENCES device_model (device_model_id),
    produced_year integer NOT NULL,
    note text
);

CREATE TABLE repair_order (
    repair_order_id serial PRIMARY KEY,
    client_id integer NOT NULL REFERENCES client (client_id),
    device_id integer NOT NULL REFERENCES device (device_id),
    request_status_id integer NOT NULL REFERENCES request_status (request_status_id),
    accepted_employee_id integer NOT NULL REFERENCES employee (employee_id),
    assigned_employee_id integer REFERENCES employee (employee_id),
    primary_order_id integer REFERENCES repair_order (repair_order_id),
    received_at timestamptz NOT NULL,
    submission_method text NOT NULL CHECK (submission_method IN ('онлайн', 'в пункте', 'курьер')),
    claimed_defect text NOT NULL,
    intake_condition text,
    diagnostics_result text,
    planned_ready_on date,
    issued_at timestamptz,
    quality_rating integer CHECK (quality_rating BETWEEN 1 AND 5)
);

CREATE TABLE performed_work (
    repair_order_id integer NOT NULL REFERENCES repair_order (repair_order_id),
    work_type_id integer NOT NULL REFERENCES work_type (work_type_id),
    performed_on date NOT NULL,
    actual_hours numeric(4, 2),
    price_at_work numeric(10, 2) NOT NULL,
    note text,
    PRIMARY KEY (repair_order_id, work_type_id)
);

CREATE TABLE installed_part (
    repair_order_id integer NOT NULL REFERENCES repair_order (repair_order_id),
    part_id integer NOT NULL REFERENCES part (part_id),
    qty integer NOT NULL,
    price_at_install numeric(10, 2) NOT NULL,
    installed_on date NOT NULL,
    PRIMARY KEY (repair_order_id, part_id)
);

CREATE TABLE payment (
    payment_id serial PRIMARY KEY,
    repair_order_id integer NOT NULL REFERENCES repair_order (repair_order_id),
    employee_id integer NOT NULL REFERENCES employee (employee_id),
    paid_at timestamptz NOT NULL,
    amount numeric(10, 2) NOT NULL,
    payment_method text NOT NULL CHECK (payment_method IN ('наличные', 'карта', 'перевод')),
    purpose text NOT NULL CHECK (purpose IN ('предоплата', 'окончательный расчёт'))
);

-- ---------------------------------------------------------------------------
-- Демонстрационные данные
-- ---------------------------------------------------------------------------

INSERT INTO device_type (name) VALUES
    ('Смартфон'), ('Ноутбук'), ('Планшет'), ('Беспроводные наушники');

INSERT INTO device_model (device_type_id, name, manufacturer, released_year) VALUES
    (1, 'iPhone 13', 'Apple', 2021),
    (2, 'ThinkPad T480', 'Lenovo', 2018),
    (3, 'iPad Air 4', 'Apple', 2020),
    (4, 'AirPods Pro 2', 'Apple', 2022);

INSERT INTO request_status (name) VALUES
    ('Принята'), ('На диагностике'), ('В ремонте'), ('Готова к выдаче'), ('Выдана'), ('Отменена');

INSERT INTO work_type (name, norm_hours, price, warranty_days) VALUES
    ('Замена экрана', 1.50, 3500.00, 90),
    ('Чистка от пыли', 0.50, 800.00, 30),
    ('Пайка контроллера', 2.00, 2500.00, 60);

INSERT INTO part (article, name, price, stock_qty, stock_checked_on, warranty_days) VALUES
    ('APL-DSP-13', 'Дисплей iPhone 13', 12000.00, 3, '2026-11-01', 90),
    ('BAT-T480', 'Аккумулятор ThinkPad T480', 4200.00, 5, '2026-11-01', 180);

INSERT INTO employee (tab_number, last_name, first_name, specialization, phone, hired_on, is_active) VALUES
    ('E-001', 'Громов', 'Павел', 'Приёмщик', '+79210000001', '2020-02-01', true),
    ('E-002', 'Соколова', 'Ирина', 'Мастер', '+79210000002', '2019-06-15', true),
    ('E-003', 'Ким', 'Даниил', 'Мастер', '+79210000003', '2023-09-01', true);

INSERT INTO client (email, last_name, first_name, middle_name, phone, registered_at, city) VALUES
    ('a.petrov@mail.ru', 'Петров', 'Алексей', 'Иванович', '+79211234567', '2026-01-10 10:00:00+03', 'Санкт-Петербург'),
    ('d.ivanov@mail.ru', 'Иванов', 'Дмитрий', 'Сергеевич', '+79211234568', '2026-02-11 11:00:00+03', 'Москва'),
    ('n.volkova@mail.ru', 'Волкова', 'Наталья', NULL, '+79211234569', '2026-03-12 12:00:00+03', 'Москва');

INSERT INTO device (serial_number, device_model_id, produced_year, note) VALUES
    ('FVFXC1ABCD01', 1, 2022, NULL),
    ('C39XX8812K', 1, 2021, 'Сколы на корпусе'),
    (NULL, 2, 2019, 'Без серийного номера'),
    ('GH2XW1KL08', 3, 2021, NULL);

INSERT INTO repair_order (client_id, device_id, request_status_id, accepted_employee_id,
                          assigned_employee_id, received_at, submission_method, claimed_defect,
                          intake_condition, diagnostics_result, planned_ready_on, issued_at,
                          quality_rating) VALUES
    (1, 1, 5, 1, 2, '2026-08-20 10:15:00+03', 'в пункте', 'Не работает кнопка питания',
     'Без повреждений', 'Замена шлейфа', '2026-08-25', '2026-08-24 18:00:00+03', 5),
    (2, 2, 3, 1, NULL, '2026-11-10 14:05:00+03', 'онлайн',
     'После ремонта не загружается установленная DOS-среда', NULL, NULL, '2026-11-12', NULL, NULL),
    (3, 3, 2, 2, 3, '2026-11-11 09:30:00+03', 'курьер',
     'Ноутбук не включается, вчера залили кофе', 'Следы жидкости', NULL, '2026-11-15', NULL, NULL);

INSERT INTO performed_work (repair_order_id, work_type_id, performed_on, actual_hours, price_at_work, note) VALUES
    (1, 1, '2026-08-22', 1.75, 3500.00, 'Дисплей заменён'),
    (1, 2, '2026-08-22', 0.50, 800.00, NULL),
    (3, 2, '2026-11-12', NULL, 800.00, 'Чистка после жидкости');

INSERT INTO installed_part (repair_order_id, part_id, qty, price_at_install, installed_on) VALUES
    (1, 1, 1, 12000.00, '2026-08-22'),
    (3, 2, 1, 4200.00, '2026-11-12');

INSERT INTO payment (repair_order_id, employee_id, paid_at, amount, payment_method, purpose) VALUES
    (1, 1, '2026-08-20 10:20:00+03', 5000.00, 'карта', 'предоплата'),
    (1, 2, '2026-08-24 18:00:00+03', 12300.00, 'наличные', 'окончательный расчёт'),
    (3, 1, '2026-11-11 09:35:00+03', 1000.00, 'перевод', 'предоплата');
