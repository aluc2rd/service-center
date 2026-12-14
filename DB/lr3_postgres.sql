--
-- PostgreSQL database dump
--

\restrict Ov0hCZ6rX6WMJuzRzsZfdLzqRz0n02ZFFT6stnodSCkwDAnPl6uBqyAVuQV0jla

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: client; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.client (
    client_id integer NOT NULL,
    email text NOT NULL,
    last_name text NOT NULL,
    first_name text NOT NULL,
    middle_name text,
    phone text NOT NULL,
    registered_at timestamp with time zone DEFAULT now() NOT NULL,
    city text NOT NULL,
    CONSTRAINT client_phone_check CHECK ((phone ~ '^\+7[0-9]{10}$'::text))
);


ALTER TABLE public.client OWNER TO postgres;

--
-- Name: TABLE client; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.client IS 'Клиент';


--
-- Name: COLUMN client.client_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.client.client_id IS 'ID клиента';


--
-- Name: COLUMN client.email; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.client.email IS 'Электронная почта (уникальная, логин кабинета)';


--
-- Name: COLUMN client.last_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.client.last_name IS 'Фамилия';


--
-- Name: COLUMN client.first_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.client.first_name IS 'Имя';


--
-- Name: COLUMN client.middle_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.client.middle_name IS 'Отчество';


--
-- Name: COLUMN client.phone; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.client.phone IS 'Телефон в формате +7XXXXXXXXXX';


--
-- Name: COLUMN client.registered_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.client.registered_at IS 'Дата и время регистрации';


--
-- Name: COLUMN client.city; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.client.city IS 'Город';


--
-- Name: client_client_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.client ALTER COLUMN client_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.client_client_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: device; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.device (
    device_id integer NOT NULL,
    serial_number text,
    device_model_id integer NOT NULL,
    produced_year integer,
    note text,
    CONSTRAINT device_produced_year_check CHECK ((produced_year >= 1990))
);


ALTER TABLE public.device OWNER TO postgres;

--
-- Name: TABLE device; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.device IS 'Устройство';


--
-- Name: COLUMN device.device_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device.device_id IS 'ID устройства';


--
-- Name: COLUMN device.serial_number; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device.serial_number IS 'Серийный номер (NULL — номер не читается)';


--
-- Name: COLUMN device.device_model_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device.device_model_id IS 'Код модели';


--
-- Name: COLUMN device.produced_year; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device.produced_year IS 'Год выпуска';


--
-- Name: COLUMN device.note; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device.note IS 'Примечание';


--
-- Name: device_device_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.device ALTER COLUMN device_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.device_device_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: device_model; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.device_model (
    device_model_id integer NOT NULL,
    device_type_id integer NOT NULL,
    name text NOT NULL,
    manufacturer text NOT NULL,
    released_year integer,
    CONSTRAINT device_model_released_year_check CHECK ((released_year >= 1990))
);


ALTER TABLE public.device_model OWNER TO postgres;

--
-- Name: TABLE device_model; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.device_model IS 'Модель устройства (справочник)';


--
-- Name: COLUMN device_model.device_model_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device_model.device_model_id IS 'Код модели';


--
-- Name: COLUMN device_model.device_type_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device_model.device_type_id IS 'Код типа';


--
-- Name: COLUMN device_model.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device_model.name IS 'Наименование модели';


--
-- Name: COLUMN device_model.manufacturer; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device_model.manufacturer IS 'Производитель';


--
-- Name: COLUMN device_model.released_year; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device_model.released_year IS 'Год начала выпуска';


--
-- Name: device_model_device_model_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.device_model ALTER COLUMN device_model_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.device_model_device_model_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: device_type; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.device_type (
    device_type_id integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.device_type OWNER TO postgres;

--
-- Name: TABLE device_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.device_type IS 'Тип устройства (справочник)';


--
-- Name: COLUMN device_type.device_type_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device_type.device_type_id IS 'Код типа';


--
-- Name: COLUMN device_type.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.device_type.name IS 'Наименование типа';


--
-- Name: device_type_device_type_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.device_type ALTER COLUMN device_type_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.device_type_device_type_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: employee; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee (
    employee_id integer NOT NULL,
    tab_number text NOT NULL,
    last_name text NOT NULL,
    first_name text NOT NULL,
    specialization text,
    phone text,
    hired_on date NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT employee_phone_check CHECK ((phone ~ '^\+7[0-9]{10}$'::text))
);


ALTER TABLE public.employee OWNER TO postgres;

--
-- Name: TABLE employee; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.employee IS 'Сотрудник';


--
-- Name: COLUMN employee.employee_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.employee.employee_id IS 'ID сотрудника';


--
-- Name: COLUMN employee.tab_number; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.employee.tab_number IS 'Табельный номер';


--
-- Name: COLUMN employee.last_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.employee.last_name IS 'Фамилия';


--
-- Name: COLUMN employee.first_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.employee.first_name IS 'Имя';


--
-- Name: COLUMN employee.specialization; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.employee.specialization IS 'Специализация (NULL — универсальный мастер)';


--
-- Name: COLUMN employee.phone; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.employee.phone IS 'Телефон в формате +7XXXXXXXXXX';


--
-- Name: COLUMN employee.hired_on; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.employee.hired_on IS 'Дата приёма на работу';


--
-- Name: COLUMN employee.is_active; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.employee.is_active IS 'Работает ли сейчас';


--
-- Name: employee_employee_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.employee ALTER COLUMN employee_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.employee_employee_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: installed_part; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.installed_part (
    repair_order_id integer NOT NULL,
    part_id integer NOT NULL,
    qty integer NOT NULL,
    price_at_install numeric(10,2) NOT NULL,
    installed_on date NOT NULL,
    warranty_days integer DEFAULT 0 NOT NULL,
    warranty_until date,
    warranty_voided boolean DEFAULT false NOT NULL,
    CONSTRAINT installed_part_price_at_install_check CHECK ((price_at_install >= (0)::numeric)),
    CONSTRAINT installed_part_qty_check CHECK ((qty > 0)),
    CONSTRAINT installed_part_warranty_days_check CHECK ((warranty_days >= 0))
);


ALTER TABLE public.installed_part OWNER TO postgres;

--
-- Name: TABLE installed_part; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.installed_part IS 'Установленная запчасть (связующая: заявка — запчасть)';


--
-- Name: COLUMN installed_part.repair_order_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.installed_part.repair_order_id IS 'Номер заявки (часть составного PK)';


--
-- Name: COLUMN installed_part.part_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.installed_part.part_id IS 'ID запчасти (часть составного PK)';


--
-- Name: COLUMN installed_part.qty; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.installed_part.qty IS 'Количество';


--
-- Name: COLUMN installed_part.price_at_install; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.installed_part.price_at_install IS 'Цена на момент установки';


--
-- Name: COLUMN installed_part.installed_on; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.installed_part.installed_on IS 'Дата установки';


--
-- Name: COLUMN installed_part.warranty_voided; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.installed_part.warranty_voided IS 'Гарантия по детали аннулирована по вине потребителя';


--
-- Name: part; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.part (
    part_id integer NOT NULL,
    article text NOT NULL,
    name text NOT NULL,
    price numeric(10,2) NOT NULL,
    stock_qty integer DEFAULT 0 NOT NULL,
    stock_checked_on date,
    warranty_days integer DEFAULT 36 NOT NULL,
    CONSTRAINT part_price_check CHECK ((price >= (0)::numeric)),
    CONSTRAINT part_stock_qty_check CHECK ((stock_qty >= 0)),
    CONSTRAINT part_warranty_days_check CHECK ((warranty_days >= 0))
);


ALTER TABLE public.part OWNER TO postgres;

--
-- Name: TABLE part; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.part IS 'Запчасть (складской справочник)';


--
-- Name: COLUMN part.part_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.part.part_id IS 'ID запчасти';


--
-- Name: COLUMN part.article; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.part.article IS 'Артикул';


--
-- Name: COLUMN part.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.part.name IS 'Наименование';


--
-- Name: COLUMN part.price; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.part.price IS 'Цена для клиента';


--
-- Name: COLUMN part.stock_qty; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.part.stock_qty IS 'Остаток на складе';


--
-- Name: COLUMN part.stock_checked_on; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.part.stock_checked_on IS 'Дата последней складской проверки (инвентаризации)';


--
-- Name: COLUMN part.warranty_days; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.part.warranty_days IS 'Гарантийный срок по политике, дней';


--
-- Name: part_part_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.part ALTER COLUMN part_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.part_part_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: payment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment (
    payment_id integer NOT NULL,
    repair_order_id integer NOT NULL,
    employee_id integer NOT NULL,
    paid_at timestamp with time zone DEFAULT now() NOT NULL,
    amount numeric(10,2) NOT NULL,
    payment_method text NOT NULL,
    purpose text NOT NULL,
    CONSTRAINT payment_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT payment_payment_method_check CHECK ((payment_method = ANY (ARRAY['наличные'::text, 'карта'::text, 'перевод'::text]))),
    CONSTRAINT payment_purpose_check CHECK ((purpose = ANY (ARRAY['предоплата'::text, 'окончательный расчёт'::text])))
);


ALTER TABLE public.payment OWNER TO postgres;

--
-- Name: TABLE payment; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.payment IS 'Платёж';


--
-- Name: COLUMN payment.payment_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment.payment_id IS 'ID платежа';


--
-- Name: COLUMN payment.repair_order_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment.repair_order_id IS 'Номер заявки';


--
-- Name: COLUMN payment.employee_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment.employee_id IS 'ID сотрудника, принявшего оплату';


--
-- Name: COLUMN payment.paid_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment.paid_at IS 'Дата и время платежа';


--
-- Name: COLUMN payment.amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment.amount IS 'Сумма платежа';


--
-- Name: COLUMN payment.payment_method; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment.payment_method IS 'Способ оплаты';


--
-- Name: COLUMN payment.purpose; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment.purpose IS 'Назначение платежа';


--
-- Name: payment_payment_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.payment ALTER COLUMN payment_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.payment_payment_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: performed_work; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.performed_work (
    repair_order_id integer NOT NULL,
    work_type_id integer NOT NULL,
    performed_on date NOT NULL,
    actual_hours numeric(4,2),
    price_at_work numeric(10,2) NOT NULL,
    note text,
    warranty_days integer DEFAULT 0 NOT NULL,
    warranty_until date,
    warranty_voided boolean DEFAULT false NOT NULL,
    CONSTRAINT performed_work_actual_hours_check CHECK ((actual_hours > (0)::numeric)),
    CONSTRAINT performed_work_price_at_work_check CHECK ((price_at_work >= (0)::numeric)),
    CONSTRAINT performed_work_warranty_days_check CHECK ((warranty_days >= 0))
);


ALTER TABLE public.performed_work OWNER TO postgres;

--
-- Name: TABLE performed_work; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.performed_work IS 'Выполненная работа (связующая: заявка — вид работы)';


--
-- Name: COLUMN performed_work.repair_order_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.performed_work.repair_order_id IS 'Номер заявки (часть составного PK)';


--
-- Name: COLUMN performed_work.work_type_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.performed_work.work_type_id IS 'Код вида работы (часть составного PK)';


--
-- Name: COLUMN performed_work.performed_on; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.performed_work.performed_on IS 'Дата выполнения';


--
-- Name: COLUMN performed_work.actual_hours; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.performed_work.actual_hours IS 'Фактическая длительность, ч';


--
-- Name: COLUMN performed_work.price_at_work; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.performed_work.price_at_work IS 'Цена на момент выполнения';


--
-- Name: COLUMN performed_work.note; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.performed_work.note IS 'Комментарий';


--
-- Name: COLUMN performed_work.warranty_voided; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.performed_work.warranty_voided IS 'Гарантия по работе аннулирована по вине потребителя';


--
-- Name: refund; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.refund (
    refund_id integer NOT NULL,
    repair_order_id integer NOT NULL,
    employee_id integer NOT NULL,
    refunded_at timestamp with time zone DEFAULT now() NOT NULL,
    amount numeric(10,2) NOT NULL,
    refund_method text NOT NULL,
    CONSTRAINT refund_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT refund_method_check CHECK ((refund_method = ANY (ARRAY['наличные'::text, 'карта'::text, 'перевод'::text])))
);


ALTER TABLE public.refund OWNER TO postgres;

--
-- Name: TABLE refund; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.refund IS 'Возврат средств по заявке';


--
-- Name: COLUMN refund.refund_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.refund.refund_id IS 'ID возврата';


--
-- Name: COLUMN refund.repair_order_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.refund.repair_order_id IS 'Номер заявки';


--
-- Name: COLUMN refund.employee_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.refund.employee_id IS 'Сотрудник, оформивший возврат';


--
-- Name: COLUMN refund.refunded_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.refund.refunded_at IS 'Дата и время возврата';


--
-- Name: COLUMN refund.amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.refund.amount IS 'Сумма возврата';


--
-- Name: COLUMN refund.refund_method; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.refund.refund_method IS 'Способ возврата';


--
-- Name: refund_refund_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.refund ALTER COLUMN refund_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.refund_refund_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: repair_order; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.repair_order (
    repair_order_id integer NOT NULL,
    client_id integer NOT NULL,
    device_id integer NOT NULL,
    request_status_id integer NOT NULL,
    accepted_employee_id integer NOT NULL,
    assigned_employee_id integer,
    primary_order_id integer,
    received_at timestamp with time zone DEFAULT now() NOT NULL,
    submission_method text NOT NULL,
    claimed_defect text NOT NULL,
    intake_condition text,
    diagnostics_result text,
    planned_ready_on date,
    issued_at timestamp with time zone,
    deleted_at timestamp with time zone,
    CONSTRAINT repair_order_claimed_defect_len_check CHECK ((char_length(claimed_defect) >= 30)),
    CONSTRAINT repair_order_issued_after_received_check CHECK (((issued_at IS NULL) OR (issued_at > received_at))),
    CONSTRAINT repair_order_planned_not_earlier_check CHECK (((planned_ready_on IS NULL) OR (planned_ready_on >= (received_at)::date))),
    CONSTRAINT repair_order_submission_method_check CHECK ((submission_method = ANY (ARRAY['онлайн'::text, 'в пункте'::text, 'курьер'::text])))
);


ALTER TABLE public.repair_order OWNER TO postgres;

--
-- Name: TABLE repair_order; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.repair_order IS 'Заявка на ремонт';


--
-- Name: COLUMN repair_order.repair_order_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.repair_order_id IS 'Номер заявки';


--
-- Name: COLUMN repair_order.client_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.client_id IS 'ID клиента';


--
-- Name: COLUMN repair_order.device_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.device_id IS 'ID устройства';


--
-- Name: COLUMN repair_order.request_status_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.request_status_id IS 'Код статуса';


--
-- Name: COLUMN repair_order.accepted_employee_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.accepted_employee_id IS 'ID принявшего сотрудника';


--
-- Name: COLUMN repair_order.assigned_employee_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.assigned_employee_id IS 'ID исполнителя (NULL — не назначен)';


--
-- Name: COLUMN repair_order.primary_order_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.primary_order_id IS 'Номер первичной заявки (NULL — обращение первичное)';


--
-- Name: COLUMN repair_order.received_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.received_at IS 'Дата и время приёмки';


--
-- Name: COLUMN repair_order.submission_method; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.submission_method IS 'Способ подачи заявки';


--
-- Name: COLUMN repair_order.claimed_defect; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.claimed_defect IS 'Заявленная неисправность';


--
-- Name: COLUMN repair_order.intake_condition; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.intake_condition IS 'Состояние и комплектность при приёмке';


--
-- Name: COLUMN repair_order.diagnostics_result; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.diagnostics_result IS 'Результаты диагностики';


--
-- Name: COLUMN repair_order.planned_ready_on; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.planned_ready_on IS 'Плановая дата выдачи';


--
-- Name: COLUMN repair_order.issued_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.issued_at IS 'Фактическая дата и время выдачи';


--
-- Name: COLUMN repair_order.deleted_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.repair_order.deleted_at IS 'Дата soft delete; NULL — заявка активна';


--
-- Name: repair_order_repair_order_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.repair_order ALTER COLUMN repair_order_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.repair_order_repair_order_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: request_status; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.request_status (
    request_status_id integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.request_status OWNER TO postgres;

--
-- Name: TABLE request_status; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.request_status IS 'Статус заявки (справочник)';


--
-- Name: COLUMN request_status.request_status_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.request_status.request_status_id IS 'Код статуса';


--
-- Name: COLUMN request_status.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.request_status.name IS 'Наименование статуса';


--
-- Name: request_status_request_status_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.request_status ALTER COLUMN request_status_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.request_status_request_status_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: work_type; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.work_type (
    work_type_id integer NOT NULL,
    name text NOT NULL,
    norm_hours numeric(4,2) NOT NULL,
    price numeric(10,2) NOT NULL,
    warranty_days integer DEFAULT 90 NOT NULL,
    CONSTRAINT work_type_norm_hours_check CHECK ((norm_hours > (0)::numeric)),
    CONSTRAINT work_type_price_check CHECK ((price >= (0)::numeric)),
    CONSTRAINT work_type_warranty_days_check CHECK ((warranty_days >= 0))
);


ALTER TABLE public.work_type OWNER TO postgres;

--
-- Name: TABLE work_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.work_type IS 'Вид работы (прейскурант)';


--
-- Name: COLUMN work_type.work_type_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.work_type.work_type_id IS 'Код вида работы';


--
-- Name: COLUMN work_type.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.work_type.name IS 'Наименование работы';


--
-- Name: COLUMN work_type.norm_hours; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.work_type.norm_hours IS 'Норматив времени, ч';


--
-- Name: COLUMN work_type.price; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.work_type.price IS 'Цена работы актуальная';


--
-- Name: COLUMN work_type.warranty_days; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.work_type.warranty_days IS 'Гарантийный срок по политике, дней';


--
-- Name: work_type_work_type_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.work_type ALTER COLUMN work_type_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.work_type_work_type_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: client; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.client (client_id, email, last_name, first_name, middle_name, phone, registered_at, city) FROM stdin;
1	a.petrov@mail.ru	Петров	Алексей	Иванович	+79211234567	2026-03-12 20:42:00+04	Санкт-Петербург
2	olga.s@gmail.com	Смирнова	Ольга	Павловна	+79031234567	2026-04-02 09:15:00+04	Москва
3	ivanov_d@yandex.ru	Иванов	Дмитрий	Сергеевич	+79161234567	2026-05-18 22:03:00+04	Москва
4	m.sidorova@list.ru	Сидорова	Мария	Николаевна	+79271234567	2026-06-01 13:30:00+04	Казань
5	mikhail.k@outlook.com	Кузнецов	Михаил	Андреевич	+79051234567	2026-06-20 18:55:00+04	Нижний Новгород
6	t.vasilieva@mail.ru	Васильева	Татьяна	Игоревна	+79171234567	2026-07-15 11:08:00+04	Самара
7	egor.moroz@icloud.com	Морозов	Егор	\N	+79991234567	2026-09-20 23:47:00+04	Москва
8	n.volkova@bk.ru	Волкова	Наталья	Дмитриевна	+79261234567	2026-07-15 15:22:00+04	Москва
9	k.vasiliev@mail.ru	Васильев	Константин	Олегович	+79211234568	2026-10-01 11:00:00+04	Санкт-Петербург
10	a.smirnov@gmail.com	Смирнов	Андрей	Петрович	+79031234568	2026-10-15 15:30:00+04	Москва
11	a.novikov@yandex.ru	Новиков	Артем	Владимирович	+79001234567	2026-11-01 10:00:00+04	Москва
13	fedorova.anna@example.ru	Фёдорова	Анна	Сергеевна	+79990001122	2026-12-02 14:06:11.178956+04	Екатеринбург
14	tikhonov.pavel@example.ru	Тихонов	Павел	Викторович	+79990003344	2026-12-02 14:06:11.212002+04	Новосибирск
15	lebedeva.irina@example.ru	Лебедева	Ирина	Олеговна	+79990005566	2026-12-02 14:06:11.228192+04	Краснодар
\.


--
-- Data for Name: device; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.device (device_id, serial_number, device_model_id, produced_year, note) FROM stdin;
1	FVFXC1ABCD01	1	2021	Сколы на корпусе
2	RF8M21QWXYZK	2	2022	\N
3	\N	3	2023	Серийный номер не читается после замены задней крышки
4	\N	3	2023	Номер стёрт при эксплуатации
5	PF3KHX7701	4	2019	\N
6	CPQ-LTE-0042	5	1990	Ретро-ноутбук, коллекционный экземпляр
7	DMPX94QR21	6	2021	\N
8	GH2XW1KL08	7	2023	\N
9	AP299120XL	8	2023	Комплектность: зарядный кейс и оба наушника
10	F2H88QX310	4	\N	Корпоративный ноутбук, год выпуска не указан
11	C39XX8812K	1	2022	\N
12	SN-IP13-NEW	1	2021	Новое устройство для тестов
13	SN-T480-NEW	4	2018	\N
14	\N	6	2020	Планшет без серийного номера
15	SN-IP14-DEMO-01	9	2023	Новый iPhone 14, поступил с треснувшим дисплеем
16	SN-S23-DEMO-01	10	2023	Galaxy S23, повреждён разъём зарядки
\.


--
-- Data for Name: device_model; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.device_model (device_model_id, device_type_id, name, manufacturer, released_year) FROM stdin;
1	1	iPhone 13	Apple	2021
2	1	Galaxy S22	Samsung	2022
3	1	Redmi Note 12	Xiaomi	2023
4	2	ThinkPad T480	Lenovo	2018
5	2	LTE 286	Compaq	1990
6	3	iPad Air 4	Apple	2020
7	4	Watch Series 8	Apple	2022
8	5	AirPods Pro 2	Apple	2022
9	1	iPhone 14	Apple	2022
10	1	Galaxy S23	Samsung	2023
11	1	Pixel 7	Google	2022
12	2	ThinkPad X1 Carbon	Lenovo	2022
13	2	ProBook 450 G9	HP	2022
14	2	Latitude 5430	Dell	2022
15	3	Galaxy Tab S8	Samsung	2022
16	3	Tab P11	Lenovo	2021
17	3	MatePad 11	Huawei	2021
18	4	Galaxy Watch 5	Samsung	2022
19	4	Forerunner 255	Garmin	2022
20	4	Mi Band 7	Xiaomi	2022
21	5	Galaxy Buds 2	Samsung	2021
22	5	WF-1000XM4	Sony	2021
23	5	Tune 230NC	JBL	2022
24	1	iPhone 15	Apple	2023
25	1	iPhone 15 Pro	Apple	2023
26	1	iPhone SE 3	Apple	2022
27	1	Galaxy S21	Samsung	2021
28	1	Galaxy S24	Samsung	2024
29	1	Galaxy A54	Samsung	2023
30	1	Xiaomi 13	Xiaomi	2023
31	1	Xiaomi 14	Xiaomi	2024
32	1	Redmi Note 13	Xiaomi	2024
33	1	Pixel 8	Google	2023
34	1	Pixel 8 Pro	Google	2023
35	1	OnePlus 11	OnePlus	2023
36	1	OnePlus 12	OnePlus	2024
37	1	Huawei P60	Huawei	2023
38	1	Honor Magic 5	Honor	2023
39	1	Nothing Phone (2)	Nothing	2023
40	2	ThinkPad X1 Yoga	Lenovo	2022
41	2	ThinkPad E14	Lenovo	2023
42	2	IdeaPad 3	Lenovo	2021
43	2	MacBook Pro 14 M3	Apple	2023
44	2	MacBook Air M1	Apple	2020
45	2	Pavilion 15	HP	2022
46	2	EliteBook 840 G9	HP	2022
47	2	Inspiron 15 3520	Dell	2022
48	2	XPS 13 9315	Dell	2022
49	2	Zenbook 14 OLED	ASUS	2023
50	2	Vivobook 15	ASUS	2022
51	2	Aspire 5	Acer	2022
52	2	Swift 3	Acer	2021
53	2	Galaxy Book3	Samsung	2023
54	2	Surface Laptop 5	Microsoft	2022
55	2	Yoga Slim 7	Lenovo	2022
56	2	Prestige 14	MSI	2022
57	3	iPad Pro 11 M2	Apple	2022
58	3	iPad 10	Apple	2022
59	3	iPad mini 6	Apple	2021
60	3	Galaxy Tab S9	Samsung	2023
61	3	Galaxy Tab A8	Samsung	2021
62	3	Galaxy Tab S6 Lite	Samsung	2022
63	3	Tab M10 Plus	Lenovo	2022
64	3	Yoga Tab 13	Lenovo	2021
65	3	MatePad Pro 11	Huawei	2022
66	3	MatePad SE 10.4	Huawei	2022
67	3	Xiaomi Pad 5	Xiaomi	2021
68	3	Redmi Pad	Xiaomi	2022
69	3	Surface Pro 9	Microsoft	2022
70	3	Surface Go 3	Microsoft	2021
71	3	Pixel Tablet	Google	2023
72	3	OnePlus Pad	OnePlus	2023
73	3	Realme Pad X	Realme	2022
74	3	Nokia T20	Nokia	2021
75	4	Apple Watch SE 2	Apple	2022
76	4	Apple Watch Ultra	Apple	2022
77	4	Apple Watch Series 9	Apple	2023
78	4	Galaxy Watch 6	Samsung	2023
79	4	Galaxy Watch 4	Samsung	2021
80	4	Galaxy Watch 6 Classic	Samsung	2023
81	4	Venu 2	Garmin	2021
82	4	Fenix 7	Garmin	2022
83	4	Instinct 2	Garmin	2022
84	4	Watch GT 3	Huawei	2021
85	4	Watch Fit 2	Huawei	2022
86	4	GTR 4	Amazfit	2022
87	4	Bip 3	Amazfit	2022
88	4	Watch S1	Xiaomi	2021
89	4	Redmi Watch 3	Xiaomi	2023
90	4	Versa 4	Fitbit	2022
91	4	Charge 5	Fitbit	2021
92	4	Pacer Pro	Polar	2022
93	5	AirPods 3	Apple	2021
94	5	AirPods Pro 1	Apple	2019
95	5	AirPods 2	Apple	2019
96	5	Galaxy Buds 2 Pro	Samsung	2022
97	5	Galaxy Buds FE	Samsung	2023
98	5	Galaxy Buds Live	Samsung	2020
99	5	WF-1000XM5	Sony	2023
100	5	LinkBuds S	Sony	2022
101	5	WF-C700N	Sony	2023
102	5	FreeBuds 5i	Huawei	2023
103	5	FreeBuds Pro 2	Huawei	2022
104	5	Redmi Buds 4 Pro	Xiaomi	2022
105	5	Xiaomi Buds 3	Xiaomi	2021
106	5	Tune Flex	JBL	2022
107	5	Live Pro 2	JBL	2022
108	5	QuietComfort Earbuds II	Bose	2022
109	5	Momentum True Wireless 3	Sennheiser	2022
110	5	Beats Studio Buds	Beats	2021
\.


--
-- Data for Name: device_type; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.device_type (device_type_id, name) FROM stdin;
1	Смартфон
2	Ноутбук
3	Планшет
4	Смарт-часы
5	Беспроводные наушники
\.


--
-- Data for Name: employee; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee (employee_id, tab_number, last_name, first_name, specialization, phone, hired_on, is_active) FROM stdin;
1	T-001	Соколова	Ирина	менеджер по приёмке	+79161110001	2019-03-04	t
2	T-002	Громов	Павел	менеджер по приёмке	+79161110002	2021-08-16	t
3	T-003	Фёдоров	Артём	инженер по смартфонам	+79161110003	2018-06-01	t
4	T-011	Лапин	Сергей	инженер по ноутбукам	\N	2015-10-12	f
5	T-004	Ким	Даниил	инженер-электронщик	+79161110005	2022-02-07	t
6	T-005	Орлова	Анна	\N	+79161110006	2023-09-01	t
7	T-006	Белов	Иван	инженер по планшетам	+79161110007	2024-01-10	t
8	T-007	Чернова	Елена	инженер по смартфонам	+79161110008	2024-05-20	t
\.


--
-- Data for Name: installed_part; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.installed_part (repair_order_id, part_id, qty, price_at_install, installed_on, warranty_days, warranty_until, warranty_voided) FROM stdin;
3	4	1	2800.00	2026-06-11	30	2026-07-11	f
1	1	1	12500.00	2026-07-03	90	2026-10-01	f
1	7	1	0.00	2026-07-03	0	2026-07-03	f
2	2	1	2200.00	2026-07-16	60	2026-09-14	f
2	7	1	0.00	2026-07-16	0	2026-07-16	f
4	6	1	4200.00	2026-08-04	90	2026-11-02	f
4	7	1	0.00	2026-08-04	0	2026-08-04	f
10	4	1	2800.00	2026-08-14	30	2026-09-13	f
9	1	1	0.00	2026-09-21	90	2026-12-20	f
5	9	1	2750.00	2026-09-22	30	2026-10-22	f
12	5	1	900.00	2026-11-18	0	2026-11-18	f
16	11	1	4500.00	2026-10-11	30	2026-11-10	f
18	1	1	12500.00	2026-11-02	90	2027-01-31	f
19	3	1	3100.00	2026-11-06	60	2027-01-05	f
9	2	1	2200.00	2026-12-01	60	2027-01-30	f
43	13	1	14500.00	2026-11-18	90	2027-02-16	f
44	19	1	2800.00	2026-11-19	60	2027-01-18	f
45	16	1	2400.00	2026-11-20	60	2027-01-19	f
46	20	1	1200.00	2026-11-21	30	2026-12-21	f
47	11	1	4500.00	2026-11-22	30	2026-12-22	f
48	12	1	2000.00	2026-11-23	30	2026-12-23	f
49	33	1	6200.00	2026-11-24	90	2027-02-22	f
50	35	1	5200.00	2026-11-25	90	2027-02-23	f
51	38	1	2900.00	2026-11-26	30	2026-12-26	f
52	23	1	2800.00	2026-11-27	30	2026-12-27	f
53	21	1	1800.00	2026-11-28	30	2026-12-28	f
54	1	1	12500.00	2026-11-29	90	2027-02-27	f
55	25	1	4500.00	2026-11-30	90	2027-02-28	f
56	32	1	3300.00	2026-12-01	60	2027-01-30	f
57	3	1	3100.00	2026-12-01	60	2027-01-30	f
58	25	1	4500.00	2026-11-15	90	2027-02-13	f
59	15	1	3200.00	2026-11-16	30	2026-12-16	f
60	14	1	3500.00	2026-11-17	60	2027-01-16	f
61	17	1	5200.00	2026-11-18	90	2027-02-16	f
62	26	1	2200.00	2026-11-19	30	2026-12-19	f
\.


--
-- Data for Name: part; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.part (part_id, article, name, price, stock_qty, stock_checked_on, warranty_days) FROM stdin;
2	BAT-GS22	Аккумулятор Galaxy S22	2200.00	0	2026-09-01	60
3	BAT-IP13	Аккумулятор iPhone 13	3100.00	4	2026-09-01	60
4	KEY-T480-RU	Клавиатура ThinkPad T480, русская раскладка	2800.00	1	2026-08-15	30
5	FLEX-ANPP2-L	Шлейф разъёма зарядки AirPods Pro 2 (левый)	900.00	3	\N	0
6	SCR-IPA4	Стекло экрана iPad Air 4	4200.00	2	2026-09-01	90
7	GLS-PROT-UNI	Защитное стекло универсальное (в подарок к ремонту)	0.00	15	2026-09-01	0
8	MB-T480-I7	Системная плата ThinkPad T480 (Core i7)	15900.00	0	\N	30
9	BAT-APW8	Аккумулятор Apple Watch Series 8	2750.00	0	\N	30
10	DSP-RN12	Дисплейный модуль Redmi Note 12	3900.00	0	\N	30
11	TCH-GS22	Тачскрин Samsung Galaxy S22	4500.00	5	\N	30
12	BIOS-TP480	Микросхема BIOS ThinkPad T480	2000.00	2	\N	30
1	DSP-IP13-OLED	Дисплейный модуль iPhone 13 (OLED)	12500.00	2	2026-09-01	90
13	DSP-IP14-OLED	Дисплейный модуль iPhone 14 (OLED)	14500.00	3	\N	90
14	BAT-IP14	Аккумулятор iPhone 14	3500.00	5	\N	60
15	TCH-RN12	Тачскрин Redmi Note 12	3200.00	4	\N	30
16	BAT-RN12	Аккумулятор Redmi Note 12	2400.00	6	\N	60
17	CAM-GS23	Модуль камеры Galaxy S23	5200.00	2	\N	90
18	DSP-GS23	Дисплейный модуль Galaxy S23 (OLED)	13500.00	1	\N	90
19	BAT-S23	Аккумулятор Galaxy S23	2800.00	5	\N	60
20	FLEX-IP13-CH	Шлейф зарядки iPhone 13	1200.00	4	\N	30
21	SPEAKER-IP13	Динамик iPhone 13	1800.00	2	\N	30
22	GLASS-IP14	Защитное стекло iPhone 14	900.00	10	\N	0
23	KEY-T480-US	Клавиатура ThinkPad T480, US	2800.00	2	\N	30
24	BAT-T480	Аккумулятор ThinkPad T480	4200.00	3	\N	60
25	SSD-512	SSD 512 ГБ SATA	4500.00	4	\N	90
26	FAN-T480	Кулер ThinkPad T480	2200.00	3	\N	30
27	LCD-T480	Матрица ThinkPad T480 14"	8900.00	1	\N	90
28	MB-T480-I5	Системная плата ThinkPad T480 (Core i5)	12000.00	1	\N	30
29	CHG-T480	Разъём питания ThinkPad T480	2500.00	3	\N	30
30	KEY-X1C	Клавиатура ThinkPad X1 Carbon	4200.00	2	\N	30
31	DSP-IPA4	Дисплейный модуль iPad Air 4	7900.00	2	\N	90
32	BAT-IPA4	Аккумулятор iPad Air 4	3300.00	3	\N	60
33	TCH-IPA4	Тачскрин iPad Air 4	6200.00	2	\N	90
34	GLASS-IPA4	Защитное стекло iPad Air 4	1400.00	8	\N	0
35	DSP-APW8	Дисплейный модуль Apple Watch Series 8	5200.00	2	\N	90
36	STRAP-APW8	Ремешок Apple Watch Series 8	1900.00	6	\N	0
37	GLASS-APW8	Защитное стекло Apple Watch Series 8	1200.00	5	\N	30
38	CASE-APP2	Зарядный кейс AirPods Pro 2	2900.00	4	\N	30
39	BAT-APP2-L	Аккумулятор AirPods Pro 2 (левый)	1100.00	5	\N	30
40	BAT-APP2-R	Аккумулятор AirPods Pro 2 (правый)	1100.00	5	\N	30
41	EARTIP-APP2	Амбушюры AirPods Pro 2 (комплект)	500.00	10	\N	0
42	CLEAN-KIT	Комплект для чистки техники	300.00	20	\N	0
\.


--
-- Data for Name: payment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment (payment_id, repair_order_id, employee_id, paid_at, amount, payment_method, purpose) FROM stdin;
1	3	1	2026-06-11 19:25:00+04	5800.00	наличные	окончательный расчёт
2	1	1	2026-07-04 18:35:00+04	17500.00	карта	окончательный расчёт
3	11	2	2026-07-08 16:05:00+04	1500.00	перевод	окончательный расчёт
4	2	2	2026-07-15 14:00:00+04	2000.00	перевод	предоплата
5	2	2	2026-07-16 15:05:00+04	2200.00	карта	окончательный расчёт
6	4	2	2026-08-05 17:50:00+04	9200.00	перевод	окончательный расчёт
7	10	1	2026-08-14 19:45:00+04	6300.00	наличные	окончательный расчёт
8	8	2	2026-08-20 19:00:00+04	500.00	карта	окончательный расчёт
9	5	1	2026-09-19 16:30:00+04	1000.00	карта	предоплата
10	6	2	2026-11-18 15:31:53.807215+04	2000.00	перевод	предоплата
11	12	1	2026-11-18 15:31:53.807215+04	4900.00	карта	окончательный расчёт
12	16	1	2026-10-12 17:10:00+04	4000.00	карта	окончательный расчёт
13	18	1	2026-11-03 19:10:00+04	17000.00	наличные	окончательный расчёт
14	19	2	2026-11-06 16:10:00+04	2000.00	перевод	окончательный расчёт
15	17	2	2026-10-20 10:40:00+04	1000.00	карта	предоплата
39	43	1	2026-12-02 14:13:44.358206+04	3000.00	карта	предоплата
40	44	2	2026-12-02 14:13:44.474597+04	700.00	наличные	предоплата
41	45	3	2026-12-02 14:13:44.587908+04	900.00	перевод	предоплата
42	46	5	2026-12-02 14:13:44.703526+04	1100.00	карта	предоплата
43	47	6	2026-12-02 14:13:44.820071+04	1300.00	наличные	предоплата
44	48	7	2026-12-02 14:13:44.940644+04	1500.00	перевод	предоплата
45	49	8	2026-12-02 14:13:45.09427+04	1700.00	карта	предоплата
46	50	1	2026-12-02 14:13:45.208231+04	1900.00	наличные	предоплата
47	51	2	2026-12-02 14:13:45.325367+04	2100.00	перевод	предоплата
48	52	3	2026-12-02 14:13:45.441264+04	2300.00	карта	предоплата
49	53	5	2026-12-02 14:13:45.552035+04	2500.00	наличные	предоплата
50	54	6	2026-12-02 14:13:45.667576+04	2700.00	перевод	предоплата
51	55	7	2026-12-02 14:13:45.783922+04	2900.00	карта	предоплата
52	56	8	2026-12-02 14:13:45.897934+04	3100.00	наличные	предоплата
53	57	1	2026-12-02 14:13:46.012461+04	3300.00	перевод	предоплата
54	58	2	2026-12-02 14:13:46.127727+04	3500.00	карта	предоплата
55	59	3	2026-12-02 14:13:46.244803+04	3700.00	наличные	предоплата
56	60	5	2026-12-02 14:13:46.395333+04	3900.00	перевод	предоплата
57	61	6	2026-12-02 14:13:46.510463+04	4100.00	карта	предоплата
58	62	7	2026-12-02 14:13:46.624718+04	4300.00	перевод	предоплата
59	63	7	2026-12-08 00:37:22.636267+04	4000.00	карта	предоплата
\.


--
-- Data for Name: performed_work; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.performed_work (repair_order_id, work_type_id, performed_on, actual_hours, price_at_work, note, warranty_days, warranty_until, warranty_voided) FROM stdin;
3	1	2026-06-10	0.50	500.00	\N	0	2026-06-10	f
3	5	2026-06-11	1.50	2500.00	Клавиатура русской раскладки с подсветкой	90	2026-09-09	f
11	1	2026-06-25	1.00	500.00	Ретро-техника: повышенная трудоёмкость диагностики	0	2026-06-25	f
11	9	2026-06-27	2.00	1000.00	Восстановлена загрузочная дискета, настроена DOS-среда	90	2026-09-25	f
1	1	2026-07-02	0.50	500.00	\N	0	2026-07-02	f
1	2	2026-07-03	2.00	4500.00	Установлен оригинальный дисплейный модуль	90	2026-10-01	f
2	1	2026-07-15	0.50	500.00	\N	0	2026-07-15	f
2	3	2026-07-16	1.00	1500.00	\N	60	2026-09-14	f
4	1	2026-08-03	0.50	500.00	\N	0	2026-08-03	f
4	2	2026-08-04	2.50	4500.00	Замена стекла выполняется в составе дисплейного модуля	90	2026-11-02	f
10	1	2026-08-14	0.50	500.00	\N	0	2026-08-14	f
10	4	2026-08-14	3.00	3000.00	Залитие кофе, гарантия на работу не предоставляется	0	2026-08-14	f
8	1	2026-08-20	0.50	500.00	Кейс неремонтопригоден, ремонт отменён	0	2026-08-20	f
9	6	2026-08-30	0.50	0.00	Гарантийное обслуживание, клиенту не начисляется	0	2026-08-30	f
9	2	2026-09-21	\N	0.00	Повторная замена модуля по гарантии, работа не завершена	90	2026-12-20	f
5	1	2026-09-19	0.50	500.00	\N	0	2026-09-19	f
5	3	2026-09-22	1.00	1500.00	\N	60	2026-11-21	f
6	1	2026-09-21	0.50	500.00	\N	0	2026-09-21	f
6	8	2026-09-22	\N	3500.00	Работа не завершена, фактическое время не фиксировалось	90	2026-12-21	f
12	1	2026-11-18	0.50	500.00	\N	0	2026-11-18	f
12	8	2026-11-18	2.50	3500.00	Замена разъёма зарядного кейса	90	2027-02-16	f
16	1	2026-10-10	0.50	500.00	\N	0	2026-10-10	f
16	10	2026-10-11	1.50	3500.00	Установка нового тачскрина	90	2027-01-09	f
17	1	2026-10-21	1.00	500.00	\N	0	2026-10-21	f
17	5	2026-10-22	1.50	2500.00	Замена клавиатуры	90	2027-01-20	f
18	1	2026-11-01	0.50	500.00	\N	0	2026-11-01	f
18	2	2026-11-02	2.00	4500.00	Замена дисплейного модуля	90	2027-01-31	f
19	1	2026-11-05	0.50	500.00	\N	0	2026-11-05	f
19	3	2026-11-06	1.00	1500.00	Замена аккумулятора	60	2027-01-05	f
21	1	2026-11-13	0.50	500.00	\N	0	2026-11-13	f
43	1	2026-11-18	0.50	500.00	\N	0	2026-11-18	f
43	2	2026-11-18	2.00	4500.00	\N	90	2027-02-16	f
44	1	2026-11-19	0.50	500.00	\N	0	2026-11-19	f
44	3	2026-11-19	1.00	1500.00	\N	60	2027-01-18	f
45	1	2026-11-20	0.50	500.00	\N	0	2026-11-20	f
45	3	2026-11-20	1.00	1500.00	\N	60	2027-01-19	f
46	1	2026-11-21	0.50	500.00	\N	0	2026-11-21	f
46	8	2026-11-21	2.50	3500.00	\N	90	2027-02-19	f
47	1	2026-11-22	0.50	500.00	\N	0	2026-11-22	f
47	10	2026-11-22	1.50	3500.00	\N	90	2027-02-20	f
48	1	2026-11-23	0.50	500.00	\N	0	2026-11-23	f
48	11	2026-11-23	1.00	1500.00	\N	90	2027-02-21	f
49	1	2026-11-24	0.50	500.00	\N	0	2026-11-24	f
49	10	2026-11-24	1.50	3500.00	\N	90	2027-02-22	f
50	1	2026-11-25	0.50	500.00	\N	0	2026-11-25	f
50	2	2026-11-25	2.00	4500.00	\N	90	2027-02-23	f
51	1	2026-11-26	0.50	500.00	\N	0	2026-11-26	f
51	8	2026-11-26	2.50	3500.00	\N	90	2027-02-24	f
52	1	2026-11-27	0.50	500.00	\N	0	2026-11-27	f
52	5	2026-11-27	1.50	2500.00	\N	90	2027-02-25	f
53	1	2026-11-28	0.50	500.00	\N	0	2026-11-28	f
53	13	2026-11-28	1.00	1800.00	\N	90	2027-02-26	f
54	1	2026-11-29	0.50	500.00	\N	0	2026-11-29	f
54	2	2026-11-29	2.00	4500.00	\N	90	2027-02-27	f
55	1	2026-11-30	0.50	500.00	\N	0	2026-11-30	f
55	15	2026-11-30	1.00	2000.00	\N	90	2027-02-28	f
56	1	2026-12-01	0.50	500.00	\N	0	2026-12-01	f
56	3	2026-12-01	1.00	1500.00	\N	60	2027-01-30	f
57	1	2026-12-01	0.50	500.00	\N	0	2026-12-01	f
57	3	2026-12-01	1.00	1500.00	\N	60	2027-01-30	f
58	1	2026-11-15	0.50	500.00	\N	0	2026-11-15	f
58	15	2026-11-15	1.00	2000.00	\N	90	2027-02-13	f
59	1	2026-11-16	0.50	500.00	\N	0	2026-11-16	f
59	10	2026-11-16	1.50	3500.00	\N	90	2027-02-14	f
60	1	2026-11-17	0.50	500.00	\N	0	2026-11-17	f
60	3	2026-11-17	1.00	1500.00	\N	60	2027-01-16	f
61	1	2026-11-18	0.50	500.00	\N	0	2026-11-18	f
61	12	2026-11-18	1.00	3000.00	\N	90	2027-02-16	f
62	1	2026-11-19	0.50	500.00	\N	0	2026-11-19	f
62	14	2026-11-19	1.00	2200.00	\N	30	2026-12-19	f
63	8	2026-12-07	2.50	3500.00	\N	90	2027-03-07	f
64	8	2026-12-07	2.50	3500.00	\N	90	2027-03-07	f
64	4	2026-12-07	3.00	0.00	\N	0	2026-12-07	f
64	11	2026-12-07	1.00	0.00	\N	90	2027-03-07	f
65	2	2026-12-07	2.00	4500.00	\N	90	2027-03-07	f
66	2	2026-12-07	2.00	0.00	\N	90	2027-03-07	f
66	4	2026-12-07	3.00	3000.00	\N	0	2026-12-07	f
66	10	2026-12-07	1.50	0.00	\N	90	2027-03-07	f
\.


--
-- Data for Name: refund; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.refund (refund_id, repair_order_id, employee_id, refunded_at, amount, refund_method) FROM stdin;
2	63	7	2026-12-08 00:37:43.305414+04	500.00	карта
\.


--
-- Data for Name: repair_order; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.repair_order (repair_order_id, client_id, device_id, request_status_id, accepted_employee_id, assigned_employee_id, primary_order_id, received_at, submission_method, claimed_defect, intake_condition, diagnostics_result, planned_ready_on, issued_at, deleted_at) FROM stdin;
2	2	2	5	2	3	\N	2026-07-15 13:40:00+04	онлайн	Быстро разряжается, хватает на полдня	Следов вскрытия нет	Износ аккумулятора 62 %, требуется замена	2026-07-16	2026-07-16 15:00:00+04	\N
3	3	5	5	1	4	\N	2026-06-10 10:30:00+04	в пункте	Не работают клавиши, залипает пробел	Потёртости корпуса, зарядное устройство в комплекте	Механический износ клавиатуры	2026-06-12	2026-06-11 19:20:00+04	\N
4	4	7	5	2	5	\N	2026-08-03 12:00:00+04	курьер	Треснуло стекло, изображение есть	Трещина от угла экрана, сенсор откликается	Требуется замена стекла дисплейного модуля	2026-08-05	2026-08-05 17:45:00+04	\N
6	6	3	3	2	3	\N	2026-09-21 11:05:00+04	онлайн	Не заряжается, кабель не фиксируется	Сколы на задней крышке	Выгорел разъём питания, требуется восстановление	2026-09-25	\N	\N
7	7	4	2	1	\N	\N	2026-09-22 14:45:00+04	в пункте	Перегревается и самопроизвольно перезагружается	Корпус без повреждений	\N	2026-09-24	\N	\N
10	2	10	5	1	5	\N	2026-08-14 11:05:00+04	в пункте	Ноутбук не включается, вчера залили кофе	Следы жидкости на клавиатуре	Залитие: окислены контакты, клавиатура под замену	2026-08-14	2026-08-14 19:40:00+04	\N
11	3	6	5	2	4	\N	2026-06-25 12:30:00+04	в пункте	Не читает дискету, артефакты на экране	Ретро-ноутбук, принят как коллекционный экземпляр	Окислены контакты привода, требуется чистка и настройка ПО	2026-07-10	2026-07-08 16:00:00+04	\N
13	4	7	2	2	\N	\N	2026-09-22 19:05:00+04	курьер	Планшет не принимает заряд после замены стекла	Доставлен курьером, исполнитель ещё не назначен	\N	2026-09-26	\N	\N
14	3	6	1	2	\N	11	2026-11-18 15:31:53.807215+04	онлайн	После ремонта не загружается установленная DOS-среда (гарантийное обращение)	\N	\N	2026-11-20	\N	\N
16	9	12	5	1	3	\N	2026-10-10 12:00:00+04	в пункте	Не реагирует на касания в нижней части экрана, требуется замена тачскрина	Следов вскрытия нет, комплект полный	Требуется замена тачскрина	2026-10-12	2026-10-12 17:00:00+04	\N
18	1	12	5	1	8	\N	2026-11-01 15:00:00+04	в пункте	После падения на асфальт разбилось защитное стекло и не работает сенсор	Разбит экран, корпус цел	Замена дисплейного модуля	2026-11-03	2026-11-03 19:00:00+04	\N
19	2	2	5	2	3	\N	2026-11-05 11:15:00+04	онлайн	Устройство быстро разряжается и выключается при нагрузке, нужна замена АКБ	Состояние хорошее	Износ аккумулятора	2026-11-06	2026-11-06 16:00:00+04	\N
20	10	14	1	1	\N	\N	2026-11-10 13:00:00+04	курьер	Планшет не включается после обновления операционной системы, завис на логотипе	Доставлен курьером	\N	2026-11-15	\N	\N
21	9	13	2	2	7	\N	2026-11-12 17:45:00+04	в пункте	Ноутбук сильно греется и самопроизвольно выключается во время работы	Следы пыли в решетках радиатора	Засорение системы охлаждения	2026-11-14	\N	\N
5	5	8	4	1	6	\N	2026-09-19 16:20:00+04	в пункте	Часы не держат заряд сутки, разряжаются за три часа	Царапины на стекле, ремешок клиента	Износ аккумулятора, требуется замена	2026-09-24	\N	\N
8	8	9	6	2	5	\N	2026-08-20 18:10:00+04	онлайн	Не заряжается кейс наушников, индикатор зарядки не горит	Кейс с трещиной на петле	Кейс неремонтопригоден, клиент отказался от замены	2026-08-22	\N	\N
15	1	11	1	2	\N	\N	2026-11-18 15:31:53.807215+04	онлайн	Не работает кнопка питания, включается только от зарядки	\N	\N	2026-11-21	\N	\N
12	8	9	5	1	6	\N	2026-11-18 09:10:00+04	в пункте	Не заряжается кейс наушников, согласована замена разъёма	Повторное обращение после отменённой заявки	Неисправен разъём питания кейса, восстановим	2026-11-19	2026-11-18 11:55:00+04	\N
17	10	13	3	2	7	\N	2026-10-20 10:30:00+04	онлайн	Ноутбук не включается, черный экран, подозрение на проблему с BIOS или матрицей	Потёртости на крышке	Диагностика в процессе	2026-10-25	\N	\N
9	1	1	3	1	3	1	2026-08-30 13:00:00+04	в пункте	После замены экрана не работает датчик приближения (гарантийный случай)	Устройство принято по гарантийному обращению	Брак установленного дисплейного модуля, гарантийная замена	2026-09-02	\N	\N
1	1	1	3	1	3	\N	2026-07-02 11:15:00+04	в пункте	Не включается, разбит экран, трещины по всей площади стекла	Сколы на стекле, корпус без трещин	Неисправен дисплейный модуль, аккумулятор в норме	2026-07-04	2026-07-04 18:30:00+04	\N
44	14	16	2	2	\N	\N	2026-11-19 11:00:00+04	в пункте	Быстро разряжается аккумулятор, нагрев при зарядке	Потертости на рамке, комплект: кабель	\N	2026-11-22	\N	\N
46	1	1	4	5	\N	\N	2026-11-21 11:00:00+04	онлайн	Не заряжается, разъём питания расшатан	Пыль в разъёме, комплект полный	\N	2026-11-24	\N	\N
48	3	5	2	7	\N	\N	2026-11-23 11:00:00+04	курьер	Ноутбук не запускается, зависает на логотипе BIOS	Корпус цел, блок питания в комплекте	\N	2026-11-26	\N	\N
49	4	7	4	8	\N	\N	2026-11-24 11:00:00+04	онлайн	Планшет не реагирует на касания после падения	Трещина на стекле, комплект: чехол	\N	2026-11-27	\N	\N
51	6	9	2	2	\N	\N	2026-11-26 11:00:00+04	курьер	Не заряжается кейс наушников, индикатор не горит	Комплект: кейс, амбушюры	\N	2026-11-29	\N	\N
53	8	11	4	5	\N	\N	2026-11-28 11:00:00+04	в пункте	Тихий динамик при звонках, после обновления ПО	Корпус цел, комплект полный	\N	2026-12-01	\N	\N
55	10	13	1	7	\N	\N	2026-11-30 11:00:00+04	онлайн	Ноутбук медленно работает, требуется установка SSD	Корпус цел, блок питания в комплекте	\N	2026-12-03	\N	\N
56	11	14	2	8	\N	\N	2026-12-01 11:00:00+04	в пункте	Планшет быстро разряжается, аккумулятор изношен	Потертости на корпусе, комплект: кабель	\N	2026-12-04	\N	\N
58	14	6	1	2	\N	\N	2026-11-15 11:00:00+04	онлайн	Старый ноутбук, требуется установка SSD и настройка	Корпус потёрт, блок питания в комплекте	\N	2026-11-18	\N	\N
59	15	4	2	3	\N	\N	2026-11-16 11:00:00+04	в пункте	Не работает сенсор после замены защитного стекла	Следы клея на рамке, комплект полный	\N	2026-11-19	\N	\N
60	1	15	4	5	\N	\N	2026-11-17 11:00:00+04	курьер	Телефон быстро разряжается, аккумулятор требует замены	Корпус цел, комплект: кабель	\N	2026-11-20	\N	\N
62	3	5	2	7	\N	\N	2026-11-19 11:00:00+04	курьер	Шумит кулер ноутбука, система перегревается	Следы пыли, комплект: блок питания	\N	2026-11-22	\N	\N
43	13	15	3	1	1	\N	2026-11-18 11:00:00+04	онлайн	Треснул дисплей после падения, сенсор работает частично	Скол на углу корпуса, комплект полный	\N	2026-11-21	\N	\N
45	15	3	3	3	3	\N	2026-11-20 11:00:00+04	курьер	Не держит заряд, выключается при нагрузке	Царапины на крышке, без чехла	\N	2026-11-23	\N	\N
47	2	2	3	6	6	\N	2026-11-22 11:00:00+04	в пункте	Разбит экран, не работает сенсор в нижней части	Трещины по всей площади, комплект полный	\N	2026-11-25	\N	\N
50	5	8	3	1	1	\N	2026-11-25 11:00:00+04	в пункте	Часы не показывают изображение, повреждён дисплей	Царапины на корпусе, ремешок в комплекте	\N	2026-11-28	\N	\N
52	7	10	3	3	3	\N	2026-11-27 11:00:00+04	онлайн	Не работают несколько клавиш клавиатуры после залития	Следы жидкости, комплект: блок питания	\N	2026-11-30	\N	\N
54	9	12	3	6	6	\N	2026-11-29 11:00:00+04	курьер	Разбит экран, не работает часть сенсора после падения	Сколы на корпусе, комплект полный	\N	2026-12-02	\N	\N
57	13	1	3	1	1	\N	2026-12-01 11:00:00+04	курьер	Телефон выключается при нагрузке, аккумулятор изношен	Трещины на стекле, комплект полный	\N	2026-12-04	\N	\N
61	2	16	3	6	6	\N	2026-11-18 11:00:00+04	онлайн	Не работает основная камера, повреждён модуль	Трещина на задней крышке, комплект полный	\N	2026-11-21	\N	\N
64	13	5	1	7	7	63	2026-12-08 00:41:37.744668+04	в пункте	екоенгнлшдгнеркпмуконлгьннрепаивреьпаобрб	\N	\N	2026-12-11	\N	\N
63	13	5	5	7	\N	\N	2026-12-08 00:35:46.731383+04	в пункте	керкуеткт 54гкнеокт 45ркуервыарвыу	\N	\N	2026-12-17	\N	\N
65	13	12	6	7	\N	\N	2026-12-08 01:15:28.100677+04	онлайн	1432565н6г7564534256743245674342	\N	\N	2026-12-15	\N	2026-12-08 01:16:07.190799+04
66	1	12	1	7	\N	18	2026-12-08 01:16:56.313296+04	курьер	Перед началом работы пересоздайте базу скриптами schema.sql, data.sql и alter.sql: так проверки\nбудут идти на известных данных. Если по лабораторной работе 3 были замечания, исправьте их до\nначала этой.	\N	\N	2026-12-11	\N	\N
\.


--
-- Data for Name: request_status; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_status (request_status_id, name) FROM stdin;
1	Принята
2	На диагностике
3	В ремонте
4	Готова к выдаче
5	Выдана
6	Отменена
\.


--
-- Data for Name: work_type; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.work_type (work_type_id, name, norm_hours, price, warranty_days) FROM stdin;
1	Диагностика	0.50	500.00	0
3	Замена аккумулятора	1.00	1500.00	60
4	Чистка после залития	3.00	3000.00	0
5	Замена клавиатуры ноутбука	1.50	2500.00	90
6	Гарантийное обслуживание	1.00	0.00	0
7	Замена материнской платы ноутбука	4.00	8000.00	90
8	Восстановление разъёма питания	2.50	3500.00	90
9	Обновление ПО и настройка	1.00	1000.00	90
10	Замена тачскрина	1.50	3500.00	90
11	Прошивка BIOS	1.00	1500.00	90
2	Замена дисплейного модуля	2.00	4500.00	90
12	Замена камеры	1.00	3000.00	90
13	Замена динамика	1.00	1800.00	90
14	Замена кулера	1.00	2200.00	30
15	Установка SSD и перенос данных	1.00	2000.00	90
\.


--
-- Name: client_client_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.client_client_id_seq', 15, true);


--
-- Name: device_device_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.device_device_id_seq', 16, true);


--
-- Name: device_model_device_model_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.device_model_device_model_id_seq', 110, true);


--
-- Name: device_type_device_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.device_type_device_type_id_seq', 5, true);


--
-- Name: employee_employee_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_employee_id_seq', 8, true);


--
-- Name: part_part_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.part_part_id_seq', 42, true);


--
-- Name: payment_payment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payment_payment_id_seq', 59, true);


--
-- Name: refund_refund_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.refund_refund_id_seq', 2, true);


--
-- Name: repair_order_repair_order_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.repair_order_repair_order_id_seq', 66, true);


--
-- Name: request_status_request_status_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.request_status_request_status_id_seq', 6, true);


--
-- Name: work_type_work_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.work_type_work_type_id_seq', 15, true);


--
-- Name: client client_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.client
    ADD CONSTRAINT client_email_key UNIQUE (email);


--
-- Name: client client_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.client
    ADD CONSTRAINT client_pkey PRIMARY KEY (client_id);


--
-- Name: device_model device_model_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device_model
    ADD CONSTRAINT device_model_pkey PRIMARY KEY (device_model_id);


--
-- Name: device device_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device
    ADD CONSTRAINT device_pkey PRIMARY KEY (device_id);


--
-- Name: device device_serial_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device
    ADD CONSTRAINT device_serial_number_key UNIQUE (serial_number);


--
-- Name: device_type device_type_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device_type
    ADD CONSTRAINT device_type_name_key UNIQUE (name);


--
-- Name: device_type device_type_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device_type
    ADD CONSTRAINT device_type_pkey PRIMARY KEY (device_type_id);


--
-- Name: employee employee_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee
    ADD CONSTRAINT employee_pkey PRIMARY KEY (employee_id);


--
-- Name: employee employee_tab_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee
    ADD CONSTRAINT employee_tab_number_key UNIQUE (tab_number);


--
-- Name: installed_part installed_part_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.installed_part
    ADD CONSTRAINT installed_part_pkey PRIMARY KEY (repair_order_id, part_id);


--
-- Name: part part_article_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.part
    ADD CONSTRAINT part_article_key UNIQUE (article);


--
-- Name: part part_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.part
    ADD CONSTRAINT part_pkey PRIMARY KEY (part_id);


--
-- Name: payment payment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_pkey PRIMARY KEY (payment_id);


--
-- Name: performed_work performed_work_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performed_work
    ADD CONSTRAINT performed_work_pkey PRIMARY KEY (repair_order_id, work_type_id);


--
-- Name: refund refund_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refund
    ADD CONSTRAINT refund_pkey PRIMARY KEY (refund_id);


--
-- Name: repair_order repair_order_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.repair_order
    ADD CONSTRAINT repair_order_pkey PRIMARY KEY (repair_order_id);


--
-- Name: request_status request_status_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_status
    ADD CONSTRAINT request_status_name_key UNIQUE (name);


--
-- Name: request_status request_status_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_status
    ADD CONSTRAINT request_status_pkey PRIMARY KEY (request_status_id);


--
-- Name: work_type work_type_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_type
    ADD CONSTRAINT work_type_name_key UNIQUE (name);


--
-- Name: work_type work_type_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.work_type
    ADD CONSTRAINT work_type_pkey PRIMARY KEY (work_type_id);


--
-- Name: device_device_model_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_device_model_id_idx ON public.device USING btree (device_model_id);


--
-- Name: device_model_device_type_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_model_device_type_id_idx ON public.device_model USING btree (device_type_id);


--
-- Name: installed_part_part_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX installed_part_part_id_idx ON public.installed_part USING btree (part_id);


--
-- Name: payment_employee_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payment_employee_id_idx ON public.payment USING btree (employee_id);


--
-- Name: payment_repair_order_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payment_repair_order_id_idx ON public.payment USING btree (repair_order_id);


--
-- Name: performed_work_work_type_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX performed_work_work_type_id_idx ON public.performed_work USING btree (work_type_id);


--
-- Name: refund_employee_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX refund_employee_id_idx ON public.refund USING btree (employee_id);


--
-- Name: refund_repair_order_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX refund_repair_order_id_idx ON public.refund USING btree (repair_order_id);


--
-- Name: repair_order_accepted_employee_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX repair_order_accepted_employee_id_idx ON public.repair_order USING btree (accepted_employee_id);


--
-- Name: repair_order_assigned_employee_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX repair_order_assigned_employee_id_idx ON public.repair_order USING btree (assigned_employee_id);


--
-- Name: repair_order_client_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX repair_order_client_id_idx ON public.repair_order USING btree (client_id);


--
-- Name: repair_order_deleted_at_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX repair_order_deleted_at_idx ON public.repair_order USING btree (deleted_at);


--
-- Name: repair_order_device_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX repair_order_device_id_idx ON public.repair_order USING btree (device_id);


--
-- Name: repair_order_primary_order_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX repair_order_primary_order_id_idx ON public.repair_order USING btree (primary_order_id);


--
-- Name: repair_order_request_status_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX repair_order_request_status_id_idx ON public.repair_order USING btree (request_status_id);


--
-- Name: device device_device_model_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device
    ADD CONSTRAINT device_device_model_id_fkey FOREIGN KEY (device_model_id) REFERENCES public.device_model(device_model_id) ON DELETE RESTRICT;


--
-- Name: device_model device_model_device_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device_model
    ADD CONSTRAINT device_model_device_type_id_fkey FOREIGN KEY (device_type_id) REFERENCES public.device_type(device_type_id) ON DELETE RESTRICT;


--
-- Name: installed_part installed_part_part_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.installed_part
    ADD CONSTRAINT installed_part_part_id_fkey FOREIGN KEY (part_id) REFERENCES public.part(part_id) ON DELETE RESTRICT;


--
-- Name: installed_part installed_part_repair_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.installed_part
    ADD CONSTRAINT installed_part_repair_order_id_fkey FOREIGN KEY (repair_order_id) REFERENCES public.repair_order(repair_order_id) ON DELETE CASCADE;


--
-- Name: payment payment_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employee(employee_id) ON DELETE RESTRICT;


--
-- Name: payment payment_repair_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_repair_order_id_fkey FOREIGN KEY (repair_order_id) REFERENCES public.repair_order(repair_order_id) ON DELETE CASCADE;


--
-- Name: performed_work performed_work_repair_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performed_work
    ADD CONSTRAINT performed_work_repair_order_id_fkey FOREIGN KEY (repair_order_id) REFERENCES public.repair_order(repair_order_id) ON DELETE CASCADE;


--
-- Name: performed_work performed_work_work_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performed_work
    ADD CONSTRAINT performed_work_work_type_id_fkey FOREIGN KEY (work_type_id) REFERENCES public.work_type(work_type_id) ON DELETE RESTRICT;


--
-- Name: refund refund_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refund
    ADD CONSTRAINT refund_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employee(employee_id) ON DELETE RESTRICT;


--
-- Name: refund refund_repair_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refund
    ADD CONSTRAINT refund_repair_order_id_fkey FOREIGN KEY (repair_order_id) REFERENCES public.repair_order(repair_order_id) ON DELETE CASCADE;


--
-- Name: repair_order repair_order_accepted_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.repair_order
    ADD CONSTRAINT repair_order_accepted_employee_id_fkey FOREIGN KEY (accepted_employee_id) REFERENCES public.employee(employee_id) ON DELETE RESTRICT;


--
-- Name: repair_order repair_order_assigned_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.repair_order
    ADD CONSTRAINT repair_order_assigned_employee_id_fkey FOREIGN KEY (assigned_employee_id) REFERENCES public.employee(employee_id) ON DELETE SET NULL;


--
-- Name: repair_order repair_order_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.repair_order
    ADD CONSTRAINT repair_order_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.client(client_id) ON DELETE RESTRICT;


--
-- Name: repair_order repair_order_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.repair_order
    ADD CONSTRAINT repair_order_device_id_fkey FOREIGN KEY (device_id) REFERENCES public.device(device_id) ON DELETE RESTRICT;


--
-- Name: repair_order repair_order_primary_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.repair_order
    ADD CONSTRAINT repair_order_primary_order_id_fkey FOREIGN KEY (primary_order_id) REFERENCES public.repair_order(repair_order_id) ON DELETE SET NULL;


--
-- Name: repair_order repair_order_request_status_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.repair_order
    ADD CONSTRAINT repair_order_request_status_id_fkey FOREIGN KEY (request_status_id) REFERENCES public.request_status(request_status_id) ON DELETE RESTRICT;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT USAGE ON SCHEMA public TO service_center_app;


--
-- Name: TABLE client; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT ON TABLE public.client TO service_center_app;


--
-- Name: SEQUENCE client_client_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.client_client_id_seq TO service_center_app;


--
-- Name: TABLE device; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT ON TABLE public.device TO service_center_app;


--
-- Name: SEQUENCE device_device_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.device_device_id_seq TO service_center_app;


--
-- Name: TABLE device_model; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT ON TABLE public.device_model TO service_center_app;


--
-- Name: TABLE device_type; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT ON TABLE public.device_type TO service_center_app;


--
-- Name: TABLE employee; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT ON TABLE public.employee TO service_center_app;


--
-- Name: TABLE installed_part; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE ON TABLE public.installed_part TO service_center_app;


--
-- Name: TABLE part; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT ON TABLE public.part TO service_center_app;


--
-- Name: TABLE payment; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE ON TABLE public.payment TO service_center_app;


--
-- Name: SEQUENCE payment_payment_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.payment_payment_id_seq TO service_center_app;


--
-- Name: TABLE performed_work; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE ON TABLE public.performed_work TO service_center_app;


--
-- Name: TABLE refund; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT ON TABLE public.refund TO service_center_app;


--
-- Name: SEQUENCE refund_refund_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.refund_refund_id_seq TO service_center_app;


--
-- Name: TABLE repair_order; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.repair_order TO service_center_app;


--
-- Name: SEQUENCE repair_order_repair_order_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.repair_order_repair_order_id_seq TO service_center_app;


--
-- Name: TABLE request_status; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT ON TABLE public.request_status TO service_center_app;


--
-- Name: TABLE work_type; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT ON TABLE public.work_type TO service_center_app;


--
-- PostgreSQL database dump complete
--

\unrestrict Ov0hCZ6rX6WMJuzRzsZfdLzqRz0n02ZFFT6stnodSCkwDAnPl6uBqyAVuQV0jla

