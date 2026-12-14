-- ============================================================================
-- 08.12.2026. Аннулирование гарантии по конкретной работе/детали.
-- ============================================================================

BEGIN;

ALTER TABLE performed_work
    ADD COLUMN IF NOT EXISTS warranty_voided boolean NOT NULL DEFAULT false;

ALTER TABLE installed_part
    ADD COLUMN IF NOT EXISTS warranty_voided boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN performed_work.warranty_voided IS
    'Гарантия по работе аннулирована по вине потребителя';
COMMENT ON COLUMN installed_part.warranty_voided IS
    'Гарантия по детали аннулирована по вине потребителя';

COMMIT;
