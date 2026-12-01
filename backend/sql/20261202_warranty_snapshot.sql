-- Гарантия фиксируется на момент выполнения работы / установки запчасти.
-- После изменения work_type.warranty_days или part.warranty_days
-- исторические строки сохраняют своё значение.

BEGIN;

ALTER TABLE performed_work
    ADD COLUMN IF NOT EXISTS warranty_days integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS warranty_until date;

ALTER TABLE installed_part
    ADD COLUMN IF NOT EXISTS warranty_days integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS warranty_until date;

-- Для уже существующих строк фиксируем текущие значения справочников.
UPDATE performed_work pw
SET warranty_days = wt.warranty_days,
    warranty_until = pw.performed_on + wt.warranty_days
FROM work_type wt
WHERE wt.work_type_id = pw.work_type_id;

UPDATE installed_part ip
SET warranty_days = p.warranty_days,
    warranty_until = ip.installed_on + p.warranty_days
FROM part p
WHERE p.part_id = ip.part_id;

ALTER TABLE performed_work
    ADD CONSTRAINT performed_work_warranty_days_check CHECK (warranty_days >= 0);

ALTER TABLE installed_part
    ADD CONSTRAINT installed_part_warranty_days_check CHECK (warranty_days >= 0);

COMMIT;
