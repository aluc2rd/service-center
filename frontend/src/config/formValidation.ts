/**
 * Флаг клиентских проверок формы.
 *
 * true  — проверять обязательные поля/CHECK до запроса (по умолчанию);
 * false — отправить данные в API и показать сообщение, полученное
 *         по SQLSTATE/имени ограничения из базы.
 */
const raw = String(import.meta.env.VITE_FORM_VALIDATION ?? 'true').toLowerCase();

export const FORM_VALIDATION_ENABLED = !['false', '0', 'off', 'no'].includes(raw);
