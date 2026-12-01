-- Оценка качества нигде не используется и все значения NULL.
-- Удаляем столбец вместе с CHECK и комментарием.
BEGIN;

ALTER TABLE repair_order
    DROP COLUMN IF EXISTS quality_rating;

COMMIT;
