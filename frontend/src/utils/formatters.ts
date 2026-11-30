const DASH = '—';

/** ISO 8601 → «10.11.2026 14:05». */
export const formatDate = (isoString: string | null | undefined): string => {
  if (!isoString) {
    return DASH;
  }

  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return DASH;
  }

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/** ISO 8601 → «10.11.2026» (без времени). */
export const formatDateOnly = (isoString: string | null | undefined): string => {
  if (!isoString) {
    return DASH;
  }

  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return DASH;
  }

  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

/** «4750.00» → «4 750,00 ₽». */
export const formatMoney = (value: string | null | undefined): string => {
  if (!value) {
    return DASH;
  }

  return `${Number(value).toLocaleString('ru-RU', { minimumFractionDigits: 2 })} ₽`;
};

/** Пустое значение/NULL → прочерк. */
export const formatNullable = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined || value === '') {
    return DASH;
  }

  return String(value);
};

export { DASH };
