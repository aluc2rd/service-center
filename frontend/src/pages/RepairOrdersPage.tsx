import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { dictionariesApi } from '../api/dictionariesApi';
import { repairOrdersApi, type DeletePreview, type RepairOrderFilters } from '../api/repairOrdersApi';
import type { DictionaryItem, RepairOrderListItem } from '../api/types';
import DeleteOrderDialog from '../components/DeleteOrderDialog';
import RepairOrdersDesign from '../design/RepairOrdersDesign';

const PAGE_SIZE = 10; // в макете ровно 10 строк

/** Начальное состояние фильтров: первая страница, свежие заявки сверху. */
const createDefaultFilters = (): RepairOrderFilters => ({
  search: '',
  status_id: undefined,
  device_type_id: undefined,
  received_from: undefined,
  received_to: undefined,
  page: 1,
  per_page: PAGE_SIZE,
  sort: 'received_at',
  order: 'desc',
});

/**
 * Любую ошибку запроса превращаем в человекочитаемый текст.
 * Сетевые сбои axios-перехватчик уже переводит в «Нет связи с сервером»,
 * здесь остаётся страховка для неожиданных исключений.
 */
const resolveErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message.trim() !== '') {
    return error.message;
  }

  return 'Нет связи с сервером';
};

export default function RepairOrdersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as
    | { createdId?: number; highlightedId?: number; notice?: string }
    | null;
  const createdId = locationState?.createdId ?? null;
  const highlightedFromState = createdId ?? locationState?.highlightedId ?? null;
  const [rows, setRows] = useState<RepairOrderListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<RepairOrderFilters>(createDefaultFilters);
  const [statuses, setStatuses] = useState<DictionaryItem[]>([]);
  const [deviceTypes, setDeviceTypes] = useState<DictionaryItem[]>([]);
  const [highlightedId, setHighlightedId] = useState<number | null>(highlightedFromState);
  const [notice, setNotice] = useState<string | null>(locationState?.notice ?? null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deletePreview, setDeletePreview] = useState<DeletePreview | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // После C2/C3 подсвечиваем созданную/изменённую строку.
  useEffect(() => {
    if (highlightedFromState === null) {
      return;
    }

    setHighlightedId(highlightedFromState);
    const timer = window.setTimeout(() => setHighlightedId(null), 6000);

    return () => window.clearTimeout(timer);
  }, [highlightedFromState]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (highlightedId === null) {
      return;
    }

    const element = document.querySelector(`[data-order-id="${highlightedId}"]`);
    element?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [highlightedId, rows]);

  // Справочники для фильтров — отдельный запрос, список грузим независимо.
  useEffect(() => {
    let cancelled = false;

    Promise.all([dictionariesApi.getStatuses(), dictionariesApi.getDeviceTypes()])
      .then(([statusList, deviceTypeList]) => {
        if (cancelled) {
          return;
        }

        setStatuses(statusList);
        setDeviceTypes(deviceTypeList);
      })
      .catch((dictionaryError: unknown) => {
        if (!cancelled) {
          console.error('Не удалось загрузить справочники:', dictionaryError);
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
      .getList(filters)
      .then((response) => {
        if (cancelled) {
          return;
        }

        setRows(response.data);
        setTotal(response.meta.total);
      })
      .catch((requestError: unknown) => {
        if (cancelled) {
          return;
        }

        // Данные неполные — показываем пустой список вместо устаревших строк.
        setRows([]);
        setTotal(0);
        setError(resolveErrorMessage(requestError));
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  /** Новые значения фильтров; любое изменение возвращает на первую страницу. */
  const handleFilterChange = useCallback((patch: Partial<RepairOrderFilters>) => {
    setFilters((previous) => ({ ...previous, ...patch, page: 1 }));
  }, []);

  /** Смена поля и направления сортировки; тоже сбрасывает страницу. */
  const handleSortChange = useCallback((sort: string, order: 'asc' | 'desc') => {
    setFilters((previous) => ({ ...previous, sort, order, page: 1 }));
  }, []);

  /** Переход на другую страницу без сброса фильтров и сортировки. */
  const handlePageChange = useCallback((page: number) => {
    setFilters((previous) => ({ ...previous, page }));
  }, []);

  /** Сброс всех фильтров, сортировки и страницы к исходному состоянию. */
  const handleResetFilters = useCallback(() => {
    setFilters(createDefaultFilters());
  }, []);

  const reloadList = useCallback(() => {
    setFilters((previous) => ({ ...previous, page: 1 }));
  }, []);

  /** C4: открыть диалог и посчитать связанные строки до DELETE. */
  const openDeleteDialog = useCallback(async (id: number) => {
    const row = rows.find((item) => item.id === id);

    const deletable = row?.status.name === 'Выдана' || row?.status.name === 'Отменена';

    if (row && !deletable) {
      setNotice('Удалять можно только выданные и отменённые заявки.');
      return;
    }

    setDeleteId(id);
    setDeletePreview(null);
    setDeleteError(null);
    setDeleteLoading(true);

    try {
      setDeletePreview(await repairOrdersApi.getDeletePreview(id));
    } catch (requestError: unknown) {
      if (requestError instanceof ApiError && requestError.status === 404) {
        setDeleteId(null);
        setNotice('Запись уже удалена. Список обновлён.');
        reloadList();
      } else {
        setDeleteError(requestError instanceof ApiError ? requestError.message : 'Не удалось получить связанные записи');
      }
    } finally {
      setDeleteLoading(false);
    }
  }, [reloadList, rows]);

  /** C4: подтверждённое удаление; 0 строк и 23503 обрабатываются отдельно. */
  const confirmDelete = useCallback(async () => {
    if (deleteId === null || deleting) {
      return;
    }

    setDeleting(true);
    setDeleteError(null);

    try {
      await repairOrdersApi.delete(deleteId);
      setDeleteId(null);
      setDeletePreview(null);
      setNotice('Заявка скрыта. Список обновлён.');
      reloadList();
    } catch (requestError: unknown) {
      if (requestError instanceof ApiError && requestError.status === 404) {
        setDeleteId(null);
        setNotice('Запись уже удалена. Список обновлён.');
        reloadList();
      } else {
        setDeleteError(requestError instanceof ApiError ? requestError.message : 'Не удалось удалить заявку');
      }
    } finally {
      setDeleting(false);
    }
  }, [deleteId, deleting, reloadList]);

  const page = filters.page ?? 1;
  const perPage = filters.per_page ?? PAGE_SIZE;
  const rangeFrom = rows.length === 0 ? 0 : (page - 1) * perPage + 1;
  const rangeTo = rows.length === 0 ? 0 : Math.min(rangeFrom + rows.length - 1, total);

  return (
    <>
      <RepairOrdersDesign
        rows={rows}
        total={total}
        rangeFrom={rangeFrom}
        rangeTo={rangeTo}
        loading={loading}
        error={error}
        currentFilters={filters}
        statusOptions={statuses}
        deviceTypeOptions={deviceTypes}
        onFilterChange={handleFilterChange}
        onSortChange={handleSortChange}
        onPageChange={handlePageChange}
        onResetFilters={handleResetFilters}
        onOpenStatistics={() => navigate('/statistics')}
        onCreateOrder={() => navigate('/repair-orders/new')}
        highlightedOrderId={highlightedId}
        notice={notice}
        onEditOrder={(id) => navigate(`/repair-orders/${id}/edit`)}
        onPayOrder={(id) => navigate(`/repair-orders/${id}/payment`)}
        onDeleteOrder={openDeleteDialog}
      />
      {deleteId !== null ? (
        <DeleteOrderDialog
          preview={deletePreview}
          loading={deleteLoading}
          error={deleteError}
          deleting={deleting}
          onConfirm={confirmDelete}
          onCancel={() => {
            if (!deleting) {
              setDeleteId(null);
              setDeletePreview(null);
              setDeleteError(null);
            }
          }}
        />
      ) : null}
    </>
  );
}
