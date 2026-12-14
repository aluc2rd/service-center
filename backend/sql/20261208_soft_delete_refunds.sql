-- ============================================================================
-- 02.12.2026. Soft delete заявок и возвраты средств.
-- Выполнять от postgres после основной схемы.
-- ============================================================================

BEGIN;

-- 1. Soft delete: заявка остаётся в БД, но исчезает из обычных списков.
ALTER TABLE repair_order
    ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE INDEX IF NOT EXISTS repair_order_deleted_at_idx
    ON repair_order (deleted_at);

COMMENT ON COLUMN repair_order.deleted_at IS
    'Дата soft delete; NULL — заявка активна';

-- 2. Возврат средств — отдельное событие, не уменьшающее payment.
CREATE TABLE IF NOT EXISTS refund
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

CREATE INDEX IF NOT EXISTS refund_repair_order_id_idx
    ON refund (repair_order_id);
CREATE INDEX IF NOT EXISTS refund_employee_id_idx
    ON refund (employee_id);

COMMENT ON TABLE refund IS 'Возврат средств по заявке';
COMMENT ON COLUMN refund.refund_id       IS 'ID возврата';
COMMENT ON COLUMN refund.repair_order_id IS 'Номер заявки';
COMMENT ON COLUMN refund.employee_id     IS 'Сотрудник, оформивший возврат';
COMMENT ON COLUMN refund.refunded_at     IS 'Дата и время возврата';
COMMENT ON COLUMN refund.amount          IS 'Сумма возврата';
COMMENT ON COLUMN refund.refund_method   IS 'Способ возврата';

-- 3. Роль приложения: возврат только создаётся и читается.
GRANT SELECT, INSERT ON public.refund TO service_center_app;
GRANT USAGE, SELECT ON SEQUENCE public.refund_refund_id_seq TO service_center_app;

COMMIT;
