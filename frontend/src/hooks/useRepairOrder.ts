import { useEffect, useState } from 'react';
import { repairOrdersApi } from '../api/repairOrdersApi';
import type { RepairOrderDetail } from '../api/types';

interface UseRepairOrderResult {
  order: RepairOrderDetail | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const resolveErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message.trim() !== '') {
    return error.message;
  }

  return 'Нет связи с сервером';
};

/** Загружает карточку заявки для экранов E5/E8. */
export function useRepairOrder(id: string | undefined): UseRepairOrderResult {
  const [order, setOrder] = useState<RepairOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    const numericId = Number(id);

    if (!Number.isFinite(numericId) || numericId <= 0) {
      setOrder(null);
      setLoading(false);
      setError('Некорректный номер заявки');
      return undefined;
    }

    let cancelled = false;

    setLoading(true);
    setError(null);

    repairOrdersApi
      .getById(numericId)
      .then((data) => {
        if (!cancelled) {
          setOrder(data);
        }
      })
      .catch((requestError: unknown) => {
        if (!cancelled) {
          setOrder(null);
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
  }, [id, refreshToken]);

  return {
    order,
    loading,
    error,
    refresh: () => setRefreshToken((value) => value + 1),
  };
}
