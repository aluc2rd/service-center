import type { CSSProperties, KeyboardEvent } from 'react';
import type {
  RepairOrderStatsRow,
  RepairOrderStatsTotals,
} from '../api/types';
import '../design/styles/fonts.css';
import '../design/styles/indexE7.css';
import '../design/styles/contentWidth.css';
import '../design/styles/controls.css';

interface Props {
  rows: RepairOrderStatsRow[];
  totals: RepairOrderStatsTotals;
  loading?: boolean;
  error?: string | null;
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onApply: () => void;
  onOpenOrders: () => void;
}

type FontWeight = '400' | '500' | '600' | '700';

/** Инлайновые переменные текста Framer — те же, что в исходном экспорте E7. */
const frameText = (
  size: string,
  weight: FontWeight,
  color: string,
  options: { lineHeight?: string; align?: 'center'; letterSpacing?: string; fontFeatures?: string } = {},
): CSSProperties =>
  ({
    '--font-selector':
      weight === '700'
        ? 'SW50ZXItQm9sZA=='
        : weight === '600'
          ? 'SW50ZXItU2VtaUJvbGQ='
          : weight === '500'
            ? 'SW50ZXItTWVkaXVt'
            : 'SW50ZXI=',
    '--framer-font-family': '"Inter"',
    '--framer-font-size': size,
    '--framer-font-style': 'normal',
    '--framer-font-variation-axes': 'normal',
    '--framer-font-weight': weight,
    '--framer-line-height': options.lineHeight ?? '1.5em',
    ...(options.align ? { '--framer-text-alignment': options.align } : {}),
    ...(options.letterSpacing ? { '--framer-letter-spacing': options.letterSpacing } : {}),
    ...(options.fontFeatures ? { '--framer-font-open-type-features': options.fontFeatures } : {}),
    '--framer-text-color': color,
  }) as CSSProperties;

const activateOnKey = (event: KeyboardEvent<HTMLElement>, action: () => void) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
};

const toNumber = (value: string | number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatNumber = (value: string | number, digits = 0): string =>
  toNumber(value).toLocaleString('ru-RU', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

const formatRub = (value: string | number, digits = 0): string =>
  `${formatNumber(value, digits)} ₽`;

/** Дробные суммы в макете E7 набраны через точку: «7 233.33 ₽». */
const formatRubWithDot = (value: string | number): string => {
  const text = toNumber(value).toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${text.replace(',', '.')} ₽`;
};

const CHART_HEIGHT = 150;

export default function StatisticsDesign({
  rows,
  totals,
  loading = false,
  error = null,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onApply,
  onOpenOrders,
}: Props) {
  const maxRevenue = Math.max(...rows.map((row) => toNumber(row.revenue)), 0);

  const barHeight = (revenue: number): number => {
    if (revenue <= 0 || maxRevenue <= 0) {
      return 0;
    }

    return Math.max(4, Math.round((revenue / maxRevenue) * CHART_HEIGHT));
  };

  return (
    <div id="main">
      <div
        data-framer-root=""
        className="framer-vGDSu framer-7iLrv framer-t3mSk framer-tevE2 framer-1qain3p"
        style={{ minHeight: '100vh', width: 'auto' } as CSSProperties}
      >
        <header className="framer-1bxxs3q" data-border="true" data-framer-name="Верхняя панель">
          <div className="framer-qxlah" data-framer-name="Логотип">
            <div className="framer-lux6rq" data-framer-name="Знак сервиса">
              <img className="framer-5fp6J framer-sseo9x" data-framer-name="Wrench" src="images/wrench-white.svg" width="24" height="24" alt="Wrench" />
            </div>
            <div className="framer-1cfanec" data-framer-name="СервисЦентр" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
              <p className="framer-text framer-styles-preset-q32cj0" data-styles-preset="z2xZicNWH" dir="auto">СервисЦентр</p>
            </div>
          </div>
          <nav className="framer-1hfdhw9" data-framer-name="Навигация">
            <div
              className="framer-tml5a2 repair-clickable"
              data-framer-name="Заявки"
              role="button"
              tabIndex={0}
              aria-label="Перейти к заявкам"
              onClick={onOpenOrders}
              onKeyDown={(event) => activateOnKey(event, onOpenOrders)}
            >
              <div className="framer-aujux5" data-framer-name="Заявки" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ '--framer-text-color': '#595959' } as CSSProperties}>
                  <span style={{ '--framer-text-color': '#595959' } as CSSProperties} className="framer-text">Заявки</span>
                </p>
              </div>
            </div>
            <div className="framer-uidbm8" data-border="true" data-framer-name="Статистика">
              <div className="framer-1djr6lf" data-framer-name="Статистика" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ '--framer-text-color': '#1677FF' } as CSSProperties}>
                  <span style={{ '--framer-text-color': '#1677FF' } as CSSProperties} className="framer-text">Статистика</span>
                </p>
              </div>
            </div>
          </nav>
          <div className="framer-x3ozzq" data-framer-name="Пользователь">
            <img className="framer-kcB2D framer-hmmgzq" data-framer-name="Bell" src="images/bell-darkgray.svg" width="24" height="24" alt="Bell" />
            <div className="framer-cufsvv" data-framer-name="Аватар">
              <div className="framer-zgsz6b" data-framer-name="ИС" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ '--framer-text-color': 'var(--token-avSssoC1_)' } as CSSProperties}>
                  <span style={{ '--framer-text-color': 'var(--token-avSssoC1_)' } as CSSProperties} className="framer-text">ИС</span>
                </p>
              </div>
            </div>
            <div className="framer-14ysopd" data-framer-name="Соколова И.П." data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
              <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Соколова И.</p>
            </div>
            <img className="framer-rjFuH framer-11r1cua" data-framer-name="Chevron Down" src="images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
          </div>
        </header>

        {loading || error ? (
          <div className={`repair-toast${error ? ' repair-toast--error' : ''}`} role="status" aria-live="polite">
            {error ?? 'Загрузка статистики…'}
          </div>
        ) : null}

        <div className="framer-ucf95u" data-framer-name="Рабочая область">
          <div className="framer-1esknge" data-framer-name="Статистика ремонтов" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
            <h1 dir="auto" style={frameText('28px', '700', 'var(--token-tJTo39HtH)', { lineHeight: '1.2em', letterSpacing: '-0.02em', fontFeatures: "'blwf' on, 'cv03' on, 'cv04' on, 'cv09' on, 'cv11' on" })} className="framer-text">
              <span style={frameText('28px', '700', 'rgb(38, 38, 38)', { lineHeight: '1.2em' })} className="framer-text">Статистика ремонтов</span>
            </h1>
          </div>

          <div className="framer-4wowwm" data-framer-name="Период отчёта">
            <div className="framer-fcypo4" data-framer-name="Период отчёта" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
              <p dir="auto" style={frameText('16px', '600', '#262626')} className="framer-text">
                <span style={frameText('16px', '600', '#262626')} className="framer-text">Период отчёта</span>
              </p>
            </div>
            <div className="framer-9acjus" data-framer-name="Поля периода">
              <div className="framer-11sogtc" data-framer-name="Дата приёмки с">
                <div className="framer-xc0ge5" data-framer-name="Дата приёмки с" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                  <p dir="auto" style={frameText('13px', '400', '#262626')} className="framer-text">
                    <span style={frameText('13px', '400', '#262626')} className="framer-text">Дата приёмки с</span>
                  </p>
                </div>
                <div className="framer-hksufk" data-border="true" data-framer-name="Дата приёмки с — календарь">
                  <div
                    className="framer-134xk63"
                    data-framer-name="Дата приёмки с"
                    data-framer-component-type="RichTextContainer"
                    style={{ transform: 'none', display: 'flex', flexDirection: 'row', alignItems: 'center', flex: '1 1 0', minWidth: 0 } as CSSProperties}
                  >
                    <input
                      type="date"
                      className="repair-control repair-date"
                      style={{ width: '100%', height: '22px', border: 0, background: 'transparent', padding: 0, color: dateFrom ? '#262626' : '#bfbfbf' }}
                      value={dateFrom}
                      max={dateTo || undefined}
                      onChange={(event) => onDateFromChange(event.target.value)}
                      onKeyDown={(event) => activateOnKey(event, onApply)}
                      aria-label="Дата приёмки с"
                    />
                  </div>
                  <img className="framer-3csDP framer-1vvizit" data-framer-name="Calendar 1" src="images/calendar-1-gray.svg" width="24" height="24" alt="Calendar 1" />
                </div>
              </div>
              <div className="framer-18ktndo" data-framer-name="по">
                <div className="framer-2tgro2" data-framer-name="по" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                  <p dir="auto" style={frameText('13px', '400', '#262626')} className="framer-text">
                    <span style={frameText('13px', '400', '#262626')} className="framer-text">по</span>
                  </p>
                </div>
                <div className="framer-2mpe3s" data-border="true" data-framer-name="по — календарь">
                  <div
                    className="framer-1kpchbb"
                    data-framer-name="по"
                    data-framer-component-type="RichTextContainer"
                    style={{ transform: 'none', display: 'flex', flexDirection: 'row', alignItems: 'center', flex: '1 1 0', minWidth: 0 } as CSSProperties}
                  >
                    <input
                      type="date"
                      className="repair-control repair-date"
                      style={{ width: '100%', height: '22px', border: 0, background: 'transparent', padding: 0, color: dateTo ? '#262626' : '#bfbfbf' }}
                      value={dateTo}
                      min={dateFrom || undefined}
                      onChange={(event) => onDateToChange(event.target.value)}
                      onKeyDown={(event) => activateOnKey(event, onApply)}
                      aria-label="Дата приёмки по"
                    />
                  </div>
                  <img className="framer-3csDP framer-b3pu40" data-framer-name="Calendar 1" src="images/calendar-1-gray.svg" width="24" height="24" alt="Calendar 1" />
                </div>
              </div>
              <div
                className="framer-r0agmh repair-clickable"
                data-framer-name="Сформировать отчёт"
                role="button"
                tabIndex={0}
                aria-label="Сформировать отчёт"
                onClick={onApply}
                onKeyDown={(event) => activateOnKey(event, onApply)}
              >
                <div className="framer-ba73eq" data-framer-name="Сформировать отчёт" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                  <p dir="auto" style={frameText('14px', '500', '#FFFFFF')} className="framer-text">
                    <span style={frameText('14px', '500', '#FFFFFF')} className="framer-text">Сформировать отчёт</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="framer-gz00g5" data-framer-name="Показатели за период">
            <div className="framer-1yo6cu2" data-framer-name="Заявок за период">
              <div className="framer-1t0erur" data-framer-name="Заявок за период" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p dir="auto" style={frameText('14px', '400', '#595959')} className="framer-text">
                  <span style={frameText('14px', '400', '#595959')} className="framer-text">Заявок за период</span>
                </p>
              </div>
              <div className="framer-6haft2" data-framer-name={String(totals.orders)} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p dir="auto" style={frameText('26px', '600', '#262626')} className="framer-text">
                  <span style={frameText('26px', '600', '#262626')} className="framer-text">{totals.orders}</span>
                </p>
              </div>
            </div>
            <div className="framer-9izsiu" data-framer-name="Общая выручка">
              <div className="framer-1kkvkhq" data-framer-name="Общая выручка" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p dir="auto" style={frameText('14px', '400', '#595959')} className="framer-text">
                  <span style={frameText('14px', '400', '#595959')} className="framer-text">Общая выручка</span>
                </p>
              </div>
              <div className="framer-3qdhni" data-framer-name={formatRub(totals.revenue)} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p dir="auto" style={frameText('26px', '600', '#262626')} className="framer-text">
                  <span style={frameText('26px', '600', '#262626')} className="framer-text">{formatRub(totals.revenue)}</span>
                </p>
              </div>
            </div>
            <div className="framer-mp616g" data-framer-name="Средний чек">
              <div className="framer-1svmn8q" data-framer-name="Средний чек" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p dir="auto" style={frameText('14px', '400', '#595959')} className="framer-text">
                  <span style={frameText('14px', '400', '#595959')} className="framer-text">Средний чек</span>
                </p>
              </div>
              <div className="framer-14e0gc5" data-framer-name={formatRub(totals.average)} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p dir="auto" style={frameText('26px', '600', '#262626')} className="framer-text">
                  <span style={frameText('26px', '600', '#262626')} className="framer-text">{formatRub(totals.average)}</span>
                </p>
              </div>
            </div>
            <div className="framer-1w9hld8" data-framer-name="Минимум / максимум">
              <div className="framer-1fitv3s" data-framer-name="Минимум / максимум" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p dir="auto" style={frameText('14px', '400', '#595959')} className="framer-text">
                  <span style={frameText('14px', '400', '#595959')} className="framer-text">Минимум / максимум</span>
                </p>
              </div>
              <div className="framer-1xsb189" data-framer-name={`${formatRub(totals.min)} / ${formatRub(totals.max)}`} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                <p dir="auto" style={frameText('26px', '600', '#262626')} className="framer-text">
                  <span style={frameText('26px', '600', '#262626')} className="framer-text">{`${formatRub(totals.min)} / ${formatRub(totals.max)}`}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="framer-ackbe1" data-framer-name="Выручка по типам устройств">
            <div className="framer-1yz7fco" data-framer-name="Выручка по типам устройств" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
              <p dir="auto" style={frameText('16px', '600', '#262626')} className="framer-text">
                <span style={frameText('16px', '600', '#262626')} className="framer-text">Выручка по типам устройств</span>
              </p>
            </div>
            <div className="framer-1trq3l4" data-border="true" data-framer-name="Таблица выручки">
              <div className="framer-ilis6c" data-border="true" data-framer-name="Заголовки таблицы">
                {([
                  ['framer-11whynu', 'Тип устройства'],
                  ['framer-1avjdkr', 'Заявок'],
                  ['framer-1hslokg', 'Выручка'],
                  ['framer-xyr430', 'Средний чек'],
                  ['framer-1celrs4', 'Минимум'],
                  ['framer-u6rhis', 'Максимум'],
                ] as const).map(([className, label]) => (
                  <div key={className} className={className} data-framer-name={label} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                    <p dir="auto" style={frameText('13px', '500', '#595959')} className="framer-text">
                      <span style={frameText('13px', '500', '#595959')} className="framer-text">{label}</span>
                    </p>
                  </div>
                ))}
              </div>
              {rows.map((row) => (
                <div key={row.id} className="framer-ox228q" data-border="true" data-framer-name="Строка таблицы">
                  {([
                    ['framer-7z792i', row.name],
                    ['framer-6w0rq7', String(row.orders)],
                    ['framer-j1d6t4', formatRub(row.revenue)],
                    ['framer-1fdtl19', formatRubWithDot(row.average)],
                    ['framer-rwxrtm', formatRub(row.min)],
                    ['framer-xf6psz', formatRub(row.max)],
                  ] as const).map(([className, value]) => (
                    <div key={className} className={className} data-framer-name={value} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                      <p dir="auto" style={frameText('14px', '400', '#262626')} className="framer-text">
                        <span style={frameText('14px', '400', '#262626')} className="framer-text">{value}</span>
                      </p>
                    </div>
                  ))}
                </div>
              ))}
              <div className="framer-nwv8zu" data-border="true" data-framer-name="Итого">
                {([
                  ['framer-1qgnrct', 'Итого'],
                  ['framer-golwiv', String(totals.orders)],
                  ['framer-lw4afb', formatRub(totals.revenue)],
                  ['framer-e770qc', formatRubWithDot(totals.average)],
                  ['framer-vbvwdj', formatRub(totals.min)],
                  ['framer-1kkzlc', formatRub(totals.max)],
                ] as const).map(([className, value]) => (
                  <div key={className} className={className} data-framer-name={value} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                    <p dir="auto" style={frameText('14px', '600', '#262626')} className="framer-text">
                      <span style={frameText('14px', '600', '#262626')} className="framer-text">{value}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="framer-16a62q7" data-framer-name="Выручка по типам устройств" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
              <p dir="auto" style={frameText('14px', '600', '#262626')} className="framer-text">
                <span style={frameText('14px', '600', '#262626')} className="framer-text">Выручка по типам устройств</span>
              </p>
            </div>
            <div className="framer-lah02w" data-border="true" data-framer-name="Столбчатая диаграмма выручки">
              {rows.map((row) => {
                const revenue = toNumber(row.revenue);
                const height = barHeight(revenue);

                return (
                  <div key={row.id} className="framer-1cy4pg5" data-framer-name={row.name}>
                    <div className="framer-lncg8j" data-framer-name={formatNumber(revenue)} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                      <p dir="auto" style={frameText('13px', '500', '#262626', { align: 'center' })} className="framer-text">
                        <span style={frameText('13px', '500', '#262626')} className="framer-text">{formatNumber(revenue)}</span>
                      </p>
                    </div>
                    <div className="framer-1lf83g0" data-framer-name="Пространство для шкалы" style={{ height: `${CHART_HEIGHT - height}px` } as CSSProperties} />
                    <div className="framer-w3e913" data-framer-name="Столбец выручки" style={{ height: `${height}px` } as CSSProperties} />
                    <div className="framer-1dpqbop" data-framer-name={row.name} data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
                      <p dir="auto" style={frameText('13px', '400', '#262626', { align: 'center' })} className="framer-text">
                        <span style={frameText('13px', '400', '#262626')} className="framer-text">{row.name}</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="framer-1gghfhv" data-framer-name="Выручка считается по ценам на момент выполнения работ и установки запчастей, а не по текущему прайсу" data-framer-component-type="RichTextContainer" style={{ transform: 'none' } as CSSProperties}>
              <p dir="auto" style={frameText('12px', '400', '#8C8C8C')} className="framer-text">
                <span style={frameText('12px', '400', '#8C8C8C')} className="framer-text">Количество заявок — без отменённых. Выручка — фактические платежи, включая отменённые заявки; средний чек — выручка на активную заявку.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div id="overlay"></div>
    </div>
  );
}
