import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dictionariesApi } from '../api/dictionariesApi';
import { repairOrdersApi } from '../api/repairOrdersApi';
import type {
  DictionaryItem,
  RepairOrderStats,
  RepairOrderStatsRow,
} from '../api/types';
import StatisticsDesign from '../design/StatisticsDesign';

const ZERO = '0.00';

const emptyRow = (deviceType: DictionaryItem): RepairOrderStatsRow => ({
  id: deviceType.id,
  name: deviceType.name,
  orders: 0,
  revenue: ZERO,
  average: ZERO,
  min: ZERO,
  max: ZERO,
});

/**
 * Ошибку запроса показываем пользователю текстом, а не роняем страницу.
 * Сетевые сбои axios-перехватчик уже переводит в «Нет связи с сервером».
 */
const resolveErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message.trim() !== '') {
    return error.message;
  }

  return 'Нет связи с сервером';
};

export default function StatisticsPage() {
  const navigate = useNavigate();
  const [deviceTypes, setDeviceTypes] = useState<DictionaryItem[]>([]);
  const [stats, setStats] = useState<RepairOrderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState({ from: '', to: '' });
  const [applied, setApplied] = useState({ from: '', to: '' });

  useEffect(() => {
    let cancelled = false;

    dictionariesApi
      .getDeviceTypes()
      .then((list) => {
        if (!cancelled) {
          setDeviceTypes(list);
        }
      })
      .catch((dictionaryError: unknown) => {
        if (!cancelled) {
          console.error('Не удалось загрузить типы устройств:', dictionaryError);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    repairOrdersApi
      .getStats({
        received_from: applied.from || undefined,
        received_to: applied.to || undefined,
      })
      .then((nextStats) => {
        if (!cancelled) {
          setStats(nextStats);
        }
      })
      .catch((requestError: unknown) => {
        if (!cancelled) {
          setStats(null);
          setError(resolveErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applied]);

  const rows = useMemo<RepairOrderStatsRow[]>(() => {
    const statRows = stats?.by_device_type ?? [];
    const base =
      deviceTypes.length > 0
        ? [...deviceTypes]
            .sort((left, right) => left.id - right.id)
            .map((deviceType) => statRows.find((row) => row.id === deviceType.id) ?? emptyRow(deviceType))
        : statRows;
    const known = new Set(base.map((row) => row.id));

    return [...base, ...statRows.filter((row) => !known.has(row.id))];
  }, [deviceTypes, stats]);

  const totals = stats?.totals ?? {
    orders: 0,
    revenue: ZERO,
    average: ZERO,
    min: ZERO,
    max: ZERO,
  };

  const handleApply = useCallback(() => {
    setApplied({ from: draft.from, to: draft.to });
  }, [draft.from, draft.to]);

  return (
    <StatisticsDesign
      rows={rows}
      totals={totals}
      loading={loading}
      error={error}
      dateFrom={draft.from}
      dateTo={draft.to}
      onDateFromChange={(value) => setDraft((previous) => ({ ...previous, from: value }))}
      onDateToChange={(value) => setDraft((previous) => ({ ...previous, to: value }))}
      onApply={handleApply}
      onOpenOrders={() => navigate('/')}
    />
  );
}
