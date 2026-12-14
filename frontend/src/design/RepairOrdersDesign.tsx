import type { CSSProperties, KeyboardEvent } from 'react';
import type { RepairOrderFilters } from '../api/repairOrdersApi';
import type { DictionaryItem, RepairOrderListItem } from '../api/types';
import { formatDateOnly } from '../utils/formatters';
import '../design/styles/fonts.css';
import '../design/styles/indexE1.css';
import '../design/styles/contentWidth.css';
import '../design/styles/controls.css';
import '../design/styles/appHeader.css';

interface Props {
  rows: RepairOrderListItem[];
  total: number;
  rangeFrom: number;
  rangeTo: number;
  /** Идёт ли запрос списка (состоянием управляет страница). */
  loading?: boolean;
  /** Человекочитаемая ошибка загрузки либо null. */
  error?: string | null;
  /** Действующие фильтры, сортировка и страница. */
  currentFilters?: RepairOrderFilters;
  /** Справочник статусов для фильтра. */
  statusOptions?: DictionaryItem[];
  /** Справочник типов устройств для фильтра. */
  deviceTypeOptions?: DictionaryItem[];
  /** Изменение фильтров: патч + автоматический переход на первую страницу. */
  onFilterChange?: (patch: Partial<RepairOrderFilters>) => void;
  /** Изменение сортировки: поле и направление. */
  onSortChange?: (sort: string, order: 'asc' | 'desc') => void;
  /** Переход на страницу результатов. */
  onPageChange?: (page: number) => void;
  /** Сброс всех фильтров и сортировки. */
  onResetFilters?: () => void;
  /** Переход на экран статистики из верхней панели. */
  onOpenStatistics?: () => void;
  /** Переход на форму C2 «Новая заявка». */
  onCreateOrder?: () => void;
  /** Заявка, которую нужно подсветить после создания. */
  highlightedOrderId?: number | null;
  /** Сообщение после создания/редактирования/удаления. */
  notice?: string | null;
  /** Карандаш в строке: открыть редактирование заявки. */
  onEditOrder?: (id: number) => void;
  /** Рубль в строке: открыть окно оплаты по заявке. */
  onPayOrder?: (id: number) => void;
  /** Корзина в строке: открыть подтверждение удаления. */
  onDeleteOrder?: (id: number) => void;
}

interface StatusPalette {
  border: string;
  background: string;
  color: string;
}

/** Цвета бейджей статусов — ровно как в исходном макете Framer. */
const STATUS_PALETTE: Record<number, StatusPalette> = {
  1: { border: '#d9d9d9', background: '#fafafa', color: '#595959' }, // Принята
  2: { border: '#91caff', background: '#e6f4ff', color: '#0958d9' }, // На диагностике
  3: { border: '#ffd591', background: '#fff7e6', color: '#d46b08' }, // В ремонте
  4: { border: '#b7eb8f', background: '#f6ffed', color: '#389e0d' }, // Готова к выдаче
  5: { border: '#d3adf7', background: '#f9f0ff', color: '#722ed1' }, // Выдана
  6: { border: '#ffa39e', background: '#fff1f0', color: '#cf1322' }, // Отменена
};

const FALLBACK_STATUS: StatusPalette = STATUS_PALETTE[1];

const STATUS_BY_NAME: Record<string, StatusPalette> = {
  'Принята': STATUS_PALETTE[1],
  'На диагностике': STATUS_PALETTE[2],
  'В ремонте': STATUS_PALETTE[3],
  'Готова к выдаче': STATUS_PALETTE[4],
  'Выдана': STATUS_PALETTE[5],
  'Отменена': STATUS_PALETTE[6],
};

const paletteFor = (status: RepairOrderListItem['status'] | undefined): StatusPalette => {
  if (!status) {
    return FALLBACK_STATUS;
  }

  return STATUS_PALETTE[status.id] ?? STATUS_BY_NAME[status.name] ?? FALLBACK_STATUS;
};

/** Инлайновые переменные текста Framer — те же, что в исходном экспорте. */
const textStyle = (size: string, color: string): CSSProperties =>
  ({
    '--font-selector': 'SW50ZXI=',
    '--framer-font-family': '"Inter"',
    '--framer-font-size': size,
    '--framer-font-style': 'normal',
    '--framer-font-variation-axes': 'normal',
    '--framer-font-weight': '400',
    '--framer-line-height': '1.5em',
    '--framer-text-color': color,
  }) as CSSProperties;

const activateOnKey = (event: KeyboardEvent<HTMLElement>, action: () => void) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
};

function RepairOrderRow({
  row,
  highlighted,
  onEdit,
  onPay,
  onDelete,
}: {
  row: RepairOrderListItem | null;
  highlighted?: boolean;
  onEdit?: (id: number) => void;
  onPay?: (id: number) => void;
  onDelete?: (id: number) => void;
}) {
  const palette = paletteFor(row?.status);
  const warranty = Boolean(row?.primary_order_id);
  const deletable = row?.status.name === 'Выдана' || row?.status.name === 'Отменена';

  return (
    <div
      className={`framer-1woqp7b${highlighted ? ' repair-row--new' : ''}`}
      data-border="true"
      data-order-id={row?.id ?? undefined}
      data-framer-name={row ? `Заявка № ${row.number}` : 'Заявка'}
      style={{ visibility: row ? 'visible' : 'hidden' } as CSSProperties}
    >
      <div className={warranty ? 'framer-i7gvqj' : 'framer-1s9e90a'} data-framer-name="Ячейка 1">
        <div
          className={warranty ? 'framer-1smwv5u' : 'framer-9p1nqr'}
          data-framer-name={row ? String(row.number) : ''}
          data-framer-component-type="RichTextContainer"
          style={{ transform: 'none' } as CSSProperties}
        >
          <p dir="auto" style={textStyle('13px', 'rgb(22, 119, 255)')} className="framer-text">
            <span style={textStyle('13px', 'rgb(22, 119, 255)')} className="framer-text">
              {row ? row.number : null}
            </span>
          </p>
        </div>
        {warranty ? (
          <div className="framer-nxx24a" data-border="true" data-framer-name="Гарантия">
            <div
              className="framer-fgekv4"
              data-framer-name="Гарантия"
              data-framer-component-type="RichTextContainer"
              style={{ transform: 'none' } as CSSProperties}
            >
              <p dir="auto" style={textStyle('10px', '#1677ff')} className="framer-text">
                <span style={textStyle('10px', '#1677ff')} className="framer-text">Гарантия</span>
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="framer-19m0ger" data-framer-name="Ячейка 2">
        <div
          className="framer-1u96vi9"
          data-framer-name={row ? row.client.full_name : ''}
          data-framer-component-type="RichTextContainer"
          style={{ transform: 'none' } as CSSProperties}
        >
          <p dir="auto" style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
            <span style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
              {row ? row.client.full_name : null}
            </span>
          </p>
        </div>
      </div>

      <div className="framer-v3leoa" data-framer-name="Ячейка 3">
        <div
          className="framer-vax68l"
          data-framer-name={row ? row.device.model : ''}
          data-framer-component-type="RichTextContainer"
          style={{ transform: 'none' } as CSSProperties}
        >
          <p dir="auto" style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
            <span style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
              {row ? row.device.model : null}
            </span>
          </p>
        </div>
      </div>

      <div className="framer-j1axrn" data-framer-name="Ячейка 4">
        <div
          className="framer-l8u8lj"
          data-framer-name={row ? row.device.type : ''}
          data-framer-component-type="RichTextContainer"
          style={{ transform: 'none' } as CSSProperties}
        >
          <p dir="auto" style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
            <span style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
              {row ? row.device.type : null}
            </span>
          </p>
        </div>
      </div>

      <div className="framer-aimglg" data-framer-name="Ячейка 5">
        <div
          className="framer-7dl1nd"
          data-framer-name={row ? row.claimed_defect : ''}
          data-framer-component-type="RichTextContainer"
          style={{ transform: 'none' } as CSSProperties}
        >
          <p dir="auto" style={textStyle('13px', 'rgb(89, 89, 89)')} className="framer-text">
            <span style={textStyle('13px', 'rgb(89, 89, 89)')} className="framer-text">
              {row ? row.claimed_defect : null}
            </span>
          </p>
        </div>
      </div>

      <div className="framer-1ok10m" data-framer-name="Ячейка 6">
        <div
          className="framer-1twchir"
          data-border="true"
          data-framer-name={row ? row.status.name : 'Статус'}
          style={
            {
              '--border-color': palette.border,
              backgroundColor: palette.background,
            } as CSSProperties
          }
        >
          <div
            className="framer-18ztflr"
            data-framer-name={row ? row.status.name : 'Статус'}
            data-framer-component-type="RichTextContainer"
            style={{ transform: 'none' } as CSSProperties}
          >
            <p dir="auto" style={textStyle('12px', palette.color)} className="framer-text">
              <span style={textStyle('12px', palette.color)} className="framer-text">
                {row ? row.status.name : null}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="framer-iocxk7" data-framer-name="Ячейка 7">
        <div
          className="framer-yql5rs"
          data-framer-name={row ? row.accepted_employee : ''}
          data-framer-component-type="RichTextContainer"
          style={{ transform: 'none' } as CSSProperties}
        >
          <p dir="auto" style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
            <span style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
              {row ? row.accepted_employee : null}
            </span>
          </p>
        </div>
      </div>

      <div className="framer-1lry31u" data-framer-name="Ячейка 8">
        <div
          className="framer-btvfxk"
          data-framer-name={row ? formatDateOnly(row.received_at) : ''}
          data-framer-component-type="RichTextContainer"
          style={{ transform: 'none' } as CSSProperties}
        >
          <p dir="auto" style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
            <span style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
              {row ? formatDateOnly(row.received_at) : null}
            </span>
          </p>
        </div>
      </div>

      <div className="framer-1rjx4qa" data-framer-name="Ячейка 9">
        <div
          className="framer-f8znb"
          data-framer-name={row ? formatDateOnly(row.planned_ready_on) : ''}
          data-framer-component-type="RichTextContainer"
          style={{ transform: 'none' } as CSSProperties}
        >
          <p dir="auto" style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
            <span style={textStyle('13px', 'rgb(38, 38, 38)')} className="framer-text">
              {row ? formatDateOnly(row.planned_ready_on) : null}
            </span>
          </p>
        </div>
      </div>

      <div className="framer-1hj8wn7" data-framer-name="Ячейка 10">
        <img
          className="framer-tySZm framer-hbdszs repair-clickable"
          data-framer-name="Pencil"
          src="images/pencil-blue.svg"
          width="24"
          height="24"
          alt="Редактировать"
          role="button"
          tabIndex={row ? 0 : -1}
          aria-label={row ? `Редактировать заявку № ${row.number}` : 'Редактировать заявку'}
          onClick={() => {
            if (row) {
              onEdit?.(row.id);
            }
          }}
          onKeyDown={(event) => activateOnKey(event, () => {
            if (row) {
              onEdit?.(row.id);
            }
          })}
        />
        <img
          className={`framer-i40Z4 framer-1wjqypg${deletable ? ' repair-clickable' : ' repair-delete-disabled'}`}
          data-framer-name="Trash"
          src="images/trash-red.svg"
          width="24"
          height="24"
          alt="Удалить"
          role="button"
          tabIndex={row && deletable ? 0 : -1}
          aria-label={row ? `Удалить заявку № ${row.number}` : 'Удалить заявку'}
          aria-disabled={!deletable}
          title={!deletable ? 'Удалять можно только выданные и отменённые заявки' : undefined}
          onClick={() => {
            if (row && deletable) {
              onDelete?.(row.id);
            }
          }}
          onKeyDown={(event) => activateOnKey(event, () => {
            if (row && deletable) {
              onDelete?.(row.id);
            }
          })}
        />
        <img
          className="framer-oDlkK framer-1zb2ti repair-clickable"
          data-framer-name="Оплата"
          src="images/oplata-blue.svg"
          width="24"
          height="24"
          alt="Оплата"
          role="button"
          tabIndex={row ? 0 : -1}
          aria-label={row ? `Оплатить заявку № ${row.number}` : 'Оплатить заявку'}
          onClick={() => {
            if (row) {
              onPay?.(row.id);
            }
          }}
          onKeyDown={(event) => activateOnKey(event, () => {
            if (row) {
              onPay?.(row.id);
            }
          })}
        />
      </div>
    </div>
  );
}

export default function RepairOrdersDesign({
  rows,
  total,
  rangeFrom,
  rangeTo,
  loading = false,
  error = null,
  currentFilters = {},
  statusOptions = [],
  deviceTypeOptions = [],
  onFilterChange,
  onSortChange,
  onPageChange,
  onResetFilters,
  onOpenStatistics,
  onCreateOrder,
  highlightedOrderId,
  notice,
  onEditOrder,
  onPayOrder,
  onDeleteOrder,
}: Props) {
  const page = currentFilters.page ?? 1;
  const perPage = currentFilters.per_page ?? 10;
  const lastPage = Math.max(1, Math.ceil(total / Math.max(perPage, 1)));
  const sortOrder = currentFilters.order === 'asc' ? 'asc' : 'desc';
  const search = currentFilters.search ?? '';
  const statusId = currentFilters.status_id;
  const deviceTypeId = currentFilters.device_type_id;
  const receivedFrom = currentFilters.received_from ?? '';
  const receivedTo = currentFilters.received_to ?? '';
  const slots = Array.from({ length: 10 }, (_, index) => rows[index] ?? null);
  const pageNumbers = Array.from({ length: lastPage }, (_, index) => index + 1);
  const counterText = error ?? (loading ? 'Загрузка…' : `Найдено: ${total} записей`);
  const counterColor = error ? '#cf1322' : loading ? '#8c8c8c' : 'var(--token-Jnf_w1zAI)';

  const goToPage = (target: number) => {
    const next = Math.min(Math.max(target, 1), lastPage);
    if (next !== page) {
      onPageChange?.(next);
    }
  };

  const activeSort = currentFilters?.sort ?? 'received_at';

  const handleHeaderSort = (field: string, initialOrder: 'asc' | 'desc') => {
    const nextOrder = activeSort === field
      ? (sortOrder === 'asc' ? 'desc' : 'asc')
      : initialOrder;
    onSortChange?.(field, nextOrder);
  };

  const headerSortProps = (field: string, label: string, initialOrder: 'asc' | 'desc' = 'asc') => ({
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': `Сортировать: ${label}`,
    title: `Сортировать: ${label}`,
    onClick: () => handleHeaderSort(field, initialOrder),
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => activateOnKey(event, () => handleHeaderSort(field, initialOrder)),
  });

  return (
    <div id="main">
      <div data-framer-root="" className="framer-fxqsr framer-iV8IJ framer-t3mSk framer-tevE2 framer-72rtr7" style={{minHeight: "100vh", width: "auto"} as CSSProperties}>
        <header className="app-header" data-framer-name="Верхняя панель">
          <div className="app-header__brand">
            <div className="app-header__logo">
              <img src="/images/wrench-white.svg" width="19" height="19" alt="" aria-hidden="true" />
            </div>
            <span className="app-header__brand-name">СервисЦентр</span>
          </div>

          <nav className="app-header__nav" aria-label="Основная навигация">
            <button
              type="button"
              className="app-header__nav-link app-header__nav-link--active"
              aria-current="page"
            >
              Заявки
            </button>
            <button
              type="button"
              className="app-header__nav-link"
              onClick={onOpenStatistics}
            >
              Статистика
            </button>
          </nav>

          <div className="app-header__user" aria-label="Пользователь">
            <img className="app-header__bell" src="/images/bell-darkgray.svg" width="19" height="19" alt="" aria-hidden="true" />
            <span className="app-header__avatar" aria-hidden="true">ИС</span>
            <span className="app-header__user-name">Соколова И.</span>
            <img className="app-header__chevron" src="/images/chevron-down-gray.svg" width="16" height="16" alt="" aria-hidden="true" />
          </div>
        </header>

        <div className="framer-11umqrv" data-framer-name="Рабочая область">
          <div className="framer-obyfb8" data-framer-name="Заголовок страницы">
            <div className="framer-1mkw48s" data-framer-name="Заявки на ремонт" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
              <h1 className="framer-text framer-styles-preset-5jx31b" data-styles-preset="ocTwkoZFu" dir="auto">Заявки на ремонт</h1>
            </div>
            <div
              className="framer-1byjm1e repair-clickable"
              data-framer-name="Новая заявка"
              role="button"
              tabIndex={0}
              aria-label="Создать новую заявку"
              onClick={onCreateOrder}
              onKeyDown={(event) => activateOnKey(event, () => onCreateOrder?.())}
            >
              <img className="framer-K11hZ framer-4f3sme" data-framer-name="Plus" src="images/plus-white.svg" width="24" height="24" alt="Plus" />
              <div className="framer-19vthh2" data-framer-name="Новая заявка" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{"--framer-text-color": "#FFFFFF"} as CSSProperties}>
                  <span style={{"--framer-text-color": "#FFFFFF"} as CSSProperties} className="framer-text">Новая заявка</span>
                </p>
              </div>
            </div>
          </div>
          <div className="framer-1p7og3y" data-framer-name="Панель фильтров">
            <div className="framer-xoctrq" data-framer-name="Поля фильтрации">
              <div className="framer-1dn9cmg" data-framer-name="Поиск">
                <div className="framer-dmxz60" data-framer-name="Поиск" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{"--framer-text-color": "#595959"} as CSSProperties}>
                    <span style={{"--framer-text-color": "#595959"} as CSSProperties} className="framer-text">Поиск</span>
                  </p>
                </div>
                <div className="framer-1dh2jxr" data-border="true" data-framer-name="Поиск по клиенту или устройству">
                  <img className="framer-4is15 framer-jsyuna" data-framer-name="Search" src="images/search-gray.svg" width="24" height="24" alt="Search" />
                  <div className="framer-1sgeju1" data-framer-name="Поиск по клиенту или устройству" data-framer-component-type="RichTextContainer" style={{transform: "none", display: "flex", flexDirection: "row", alignItems: "center"} as CSSProperties}>
                    <input
                      type="text"
                      className="repair-control"
                      style={{ flex: "1 1 0", width: "1px", border: 0, background: "transparent", color: "#262626", padding: 0 }}
                      value={search}
                      onChange={(event) => onFilterChange?.({ search: event.target.value })}
                      placeholder="Поиск по клиенту или устройству"
                      aria-label="Поиск по клиенту или устройству"
                    />
                  </div>
                </div>
              </div>
              <div className="framer-14mfd22" data-framer-name="Статус">
                <div className="framer-1hnc8ss" data-framer-name="Статус" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{"--framer-text-color": "#595959"} as CSSProperties}>
                    <span style={{"--framer-text-color": "#595959"} as CSSProperties} className="framer-text">Статус</span>
                  </p>
                </div>
                <div className="framer-cz6kjr" data-border="true" data-framer-name="Все статусы">
                  <div className="framer-ljmdv5" data-framer-name="Все статусы" data-framer-component-type="RichTextContainer" style={{transform: "none", display: "flex", flexDirection: "row", alignItems: "center"} as CSSProperties}>
                    <select
                      className="repair-control repair-select"
                      style={{ flex: "1 1 0", width: "1px", height: "22px", border: 0, background: "transparent", padding: 0, color: statusId ? "#262626" : "#bfbfbf" }}
                      value={statusId ?? ''}
                      onChange={(event) => onFilterChange?.({ status_id: event.target.value === '' ? undefined : Number(event.target.value) })}
                      aria-label="Фильтр по статусу"
                    >
                      <option value="">Все статусы</option>
                      {statusOptions.map((status) => (
                        <option key={status.id} value={status.id}>{status.name}</option>
                      ))}
                    </select>
                  </div>
                  <img className="framer-rjFuH framer-53l2r2" data-framer-name="Chevron Down" src="images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
                </div>
              </div>
              <div className="framer-nhi9o0" data-framer-name="Тип устройства">
                <div className="framer-62ids5" data-framer-name="Тип устройства" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{"--framer-text-color": "#595959"} as CSSProperties}>
                    <span style={{"--framer-text-color": "#595959"} as CSSProperties} className="framer-text">Тип устройства</span>
                  </p>
                </div>
                <div className="framer-qomkwb" data-border="true" data-framer-name="Все типы">
                  <div className="framer-12yopyq" data-framer-name="Все типы" data-framer-component-type="RichTextContainer" style={{transform: "none", display: "flex", flexDirection: "row", alignItems: "center"} as CSSProperties}>
                    <select
                      className="repair-control repair-select"
                      style={{ flex: "1 1 0", width: "1px", height: "22px", border: 0, background: "transparent", padding: 0, color: deviceTypeId ? "#262626" : "#bfbfbf" }}
                      value={deviceTypeId ?? ''}
                      onChange={(event) => onFilterChange?.({ device_type_id: event.target.value === '' ? undefined : Number(event.target.value) })}
                      aria-label="Фильтр по типу устройства"
                    >
                      <option value="">Все типы</option>
                      {deviceTypeOptions.map((deviceType) => (
                        <option key={deviceType.id} value={deviceType.id}>{deviceType.name}</option>
                      ))}
                    </select>
                  </div>
                  <img className="framer-rjFuH framer-yyz546" data-framer-name="Chevron Down" src="images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
                </div>
              </div>
              <div className="framer-ytklls" data-framer-name="Дата приёмки">
                <div className="framer-1knocqa" data-framer-name="Дата приёмки" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{"--framer-text-color": "#595959"} as CSSProperties}>
                    <span style={{"--framer-text-color": "#595959"} as CSSProperties} className="framer-text">Дата приёмки</span>
                  </p>
                </div>
                <div className="framer-hi3anz" data-border="true" data-framer-name="с  дд.мм.гггг     по  дд.мм.гггг">
                  <div className="framer-e253t8" data-framer-name="с  дд.мм.гггг     по  дд.мм.гггг" data-framer-component-type="RichTextContainer" style={{transform: "none", display: "flex", flexDirection: "row", alignItems: "center", gap: 4} as CSSProperties}>
                    <span className="repair-date-label">с</span>
                    <input
                      type="date"
                      className="repair-control repair-date"
                      style={{ flex: "0 0 auto", width: "96px", height: "22px", border: 0, background: "transparent", padding: 0, color: receivedFrom ? "#262626" : "#bfbfbf" }}
                      value={receivedFrom}
                      max={receivedTo || undefined}
                      onChange={(event) => onFilterChange?.({ received_from: event.target.value || undefined })}
                      aria-label="Дата приёмки с"
                    />
                    <span className="repair-date-label">по</span>
                    <input
                      type="date"
                      className="repair-control repair-date"
                      style={{ flex: "0 0 auto", width: "96px", height: "22px", border: 0, background: "transparent", padding: 0, color: receivedTo ? "#262626" : "#bfbfbf" }}
                      value={receivedTo}
                      min={receivedFrom || undefined}
                      onChange={(event) => onFilterChange?.({ received_to: event.target.value || undefined })}
                      aria-label="Дата приёмки по"
                    />
                  </div>
                  <img className="framer-3csDP framer-8fyxki" data-framer-name="Calendar 1" src="images/calendar-1-gray.svg" width="24" height="24" alt="Calendar 1" />
                </div>
              </div>
              <div className="framer-1vp3v79" data-framer-name="Сброс фильтров">
                <div className="framer-8jd1cz" data-framer-name=" " data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">{" "}</p>
                </div>
                <div
                  className="framer-mbgi8o repair-clickable"
                  data-border="true"
                  data-framer-name="Сбросить"
                  role="button"
                  tabIndex={0}
                  aria-label="Сбросить фильтры"
                  onClick={onResetFilters}
                  onKeyDown={(event) => activateOnKey(event, () => onResetFilters?.())}
                >
                  <div className="framer-1twy52d" data-framer-name="Сбросить" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                    <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Сбросить</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="framer-16f3enz" data-framer-name={error ?? `Найдено: ${total} записей`} data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties} role="status" aria-live="polite">
              <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{"--framer-text-color": counterColor} as CSSProperties}>
                <span style={{"--framer-text-color": counterColor} as CSSProperties} className="framer-text">{counterText}</span>
              </p>
            </div>
          </div>
          {notice ? (
            <div className="repair-notice" role="status" aria-live="polite">
              {notice}
            </div>
          ) : null}
          <div className="framer-o6ty2c" data-framer-name="Таблица заявок" aria-busy={loading}>
            <div className="framer-1hp80mn" data-border="true" data-framer-name="Заголовки столбцов">
              <div className="framer-1rlhotm repair-sortable" data-framer-name="№ заявки" {...headerSortProps('repair_order_id', '№ заявки', 'desc')}>
                <div className="framer-b7pa8i" data-framer-name="№ заявки" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">№ заявки</p>
                </div>
              </div>
              <div className="framer-2z91jk repair-sortable" data-framer-name="Клиент" {...headerSortProps('client_last_name', 'клиент')}>
                <div className="framer-20ioad" data-framer-name="Клиент" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Клиент</p>
                </div>
              </div>
              <div className="framer-wwmqrv repair-sortable" data-framer-name="Устройство" {...headerSortProps('device_model', 'устройство')}>
                <div className="framer-1oqdk0j" data-framer-name="Устройство" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Устройство</p>
                </div>
              </div>
              <div className="framer-1tzku74 repair-sortable" data-framer-name="Тип устройства" {...headerSortProps('device_type', 'тип устройства')}>
                <div className="framer-122lpzl" data-framer-name="Тип устройства" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Тип устройства</p>
                </div>
              </div>
              <div className="framer-1n8o566 repair-sortable" data-framer-name="Неисправность" {...headerSortProps('claimed_defect', 'неисправность')}>
                <div className="framer-fbo7hu" data-framer-name="Неисправность" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Неисправность</p>
                </div>
              </div>
              <div className="framer-6qoned repair-sortable" data-framer-name="Статус" {...headerSortProps('status_name', 'статус')}>
                <div className="framer-admjdh" data-framer-name="Статус" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Статус</p>
                </div>
              </div>
              <div className="framer-1d2x80m repair-sortable" data-framer-name="Принял" {...headerSortProps('accepted_employee', 'принявшего сотрудника')}>
                <div className="framer-l79xlu" data-framer-name="Принял" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Принял</p>
                </div>
              </div>
              <div className="framer-ix8d4o repair-sortable" data-framer-name="Дата приёмки" {...headerSortProps('received_at', 'дату приёмки', 'desc')}>
                <div className="framer-93kltq" data-framer-name="Дата приёмки" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Дата приёмки</p>
                </div>
                <img
                  className="framer-i3xnF framer-vuhyux repair-sort"
                  data-framer-name="Сортировка по дате приёмки"
                  src="images/sortirovka-po-ubyvaniyu-blue.svg"
                  width="24"
                  height="24"
                  alt=""
                  aria-hidden="true"
                  style={{
                    opacity: activeSort === 'received_at' ? 1 : 0.35,
                    transform: activeSort === 'received_at' && sortOrder === 'asc' ? 'rotate(180deg)' : 'none',
                  }}
                />
              </div>
              <div className="framer-e3z0e3 repair-sortable" data-framer-name="Плановая выдача" {...headerSortProps('planned_ready_on', 'плановую выдачу')}>
                <div className="framer-rdg6sr" data-framer-name="Плановая выдача" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Плановая выдача</p>
                </div>
              </div>
              <div className="framer-1ec24qr" data-framer-name="Действия">
                <div className="framer-1ir4kcv" data-framer-name="Действия" data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                  <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Действия</p>
                </div>
              </div>
            </div>
            {!loading && !error && total === 0 ? (
              <div className="repair-empty" role="status">Ничего не найдено</div>
            ) : (
              slots.map((row, index) => (
                <RepairOrderRow
                  key={row?.id ?? `empty-${index}`}
                  row={row}
                  highlighted={Boolean(row && row.id === highlightedOrderId)}
                  onEdit={onEditOrder}
                  onPay={onPayOrder}
                  onDelete={onDeleteOrder}
                />
              ))
            )}
            <div className="framer-8k2du" data-framer-name="Пагинация">
              <div className="framer-70ocfo" data-framer-name={`Показано ${rangeFrom}–${rangeTo} из ${total}`} data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{"--framer-text-color": "#8C8C8C"} as CSSProperties}>
                  <span style={{"--framer-text-color": "#8C8C8C"} as CSSProperties} className="framer-text">{`Показано ${rangeFrom}–${rangeTo} из ${total}`}</span>
                </p>
              </div>
              <div
                className={`framer-1oo91dd repair-page-btn${page <= 1 ? " repair-disabled" : ""}`}
                data-border="true"
                data-framer-name="Переключение страницы"
                role="button"
                tabIndex={page <= 1 ? -1 : 0}
                aria-disabled={page <= 1}
                aria-label="Предыдущая страница"
                onClick={() => goToPage(page - 1)}
                onKeyDown={(event) => activateOnKey(event, () => goToPage(page - 1))}
              >
                <img className="framer-4rnSx framer-u9xzxk" data-framer-name="Chevron Left" src="images/chevron-left-lightgray.svg" width="24" height="24" alt="Chevron Left" />
              </div>
              {pageNumbers.map((pageNumber) => {
                const active = pageNumber === page;
                const color = active ? "var(--token-avSssoC1_)" : "var(--token-tJTo39HtH)";

                return (
                  <div
                    key={pageNumber}
                    className={`${active ? "framer-1tlibxm" : "framer-xh7m68"} repair-page-btn`}
                    data-border="true"
                    data-framer-name={`Страница ${pageNumber}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Страница ${pageNumber}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => goToPage(pageNumber)}
                    onKeyDown={(event) => activateOnKey(event, () => goToPage(pageNumber))}
                  >
                    <div className="framer-1sfb9ew" data-framer-name={String(pageNumber)} data-framer-component-type="RichTextContainer" style={{transform: "none"} as CSSProperties}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{"--framer-text-color": color} as CSSProperties}>
                        <span style={{"--framer-text-color": color} as CSSProperties} className="framer-text">{pageNumber}</span>
                      </p>
                    </div>
                  </div>
                );
              })}
              <div
                className={`framer-1aw0vpk repair-page-btn${page >= lastPage ? " repair-disabled" : ""}`}
                data-border="true"
                data-framer-name="Переключение страницы"
                role="button"
                tabIndex={page >= lastPage ? -1 : 0}
                aria-disabled={page >= lastPage}
                aria-label="Следующая страница"
                onClick={() => goToPage(page + 1)}
                onKeyDown={(event) => activateOnKey(event, () => goToPage(page + 1))}
              >
                <img className="framer-ab47M framer-1ri61f5" data-framer-name="Chevron Right" src="images/chevron-right-darkgray.svg" width="24" height="24" alt="Chevron Right" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="overlay"></div>
    </div>
  );
}
