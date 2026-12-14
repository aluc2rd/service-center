// @ts-nocheck
import './styles/fonts.css';
import './styles/indexE8.css';
import './styles/contentWidth.css';
import './styles/controls.css';
import './styles/newRequest.css';
import './styles/e8Controls.css';
import SearchableSelect from '../components/SearchableSelect';
import { formatDate, formatDateOnly } from '../utils/formatters';

const formatDateTime = (value) => formatDate(value).replace(',', '');
const rub = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? `${number.toLocaleString('ru-RU')} ₽` : '—';
};
const rubAmount = (value) => {
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(',', '.')
    : '0.00';
};
const worksPartsTotal = (order) =>
  Number(order?.totals?.works_total ?? 0) + Number(order?.totals?.parts_total ?? 0);
const paidTotal = (order) => Number(order?.totals?.paid_total ?? 0);
const refundedTotal = (order) => Number(order?.totals?.refunded_total ?? 0);
const netPaidTotal = (order) => paidTotal(order) - refundedTotal(order);
const remaining = (order) => Math.max(worksPartsTotal(order) - netPaidTotal(order), 0);
const refundDueOf = (order) => Math.max(netPaidTotal(order) - worksPartsTotal(order), 0);
const lastPayment = (order) => order?.payments?.[order.payments.length - 1] ?? null;
const capitalize = (value) => (value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : value);

const STATUS_PALETTE = {
  1: { border: '#d9d9d9', background: '#fafafa', color: '#595959' },
  2: { border: '#91caff', background: '#e6f4ff', color: '#0958d9' },
  3: { border: '#ffd591', background: '#fff7e6', color: '#d46b08' },
  4: { border: '#b7eb8f', background: '#f6ffed', color: '#389e0d' },
  5: { border: '#d3adf7', background: '#f9f0ff', color: '#722ed1' },
  6: { border: '#ffa39e', background: '#fff1f0', color: '#cf1322' },
};
const paletteFor = (status) => STATUS_PALETTE[status?.id] ?? STATUS_PALETTE[1];

export default function PaymentDesign({
  orderNumber,
  order,
  loading,
  error,
  employees = [] as any[],
  employeeId = '',
  amount = '0',
  paymentMethod = 'карта',
  purpose = 'окончательный расчёт',
  saving = false,
  refunding = false,
  refundAmount = '0',
  refundDue = 0,
  formError = null as string | null,
  finalAllowed = false,
  maxAmount = 0,
  fullyPaid = false,
  closed = false,
  onEmployeeChange,
  onAmountChange,
  onRefundAmountChange,
  onPaymentMethodChange,
  onPurposeChange,
  onSave,
  onRefund,
}) {
  const payments = order?.payments ?? [];
  const refunds = order?.refunds ?? [];
  const palette = paletteFor(order?.status);
  const total = worksPartsTotal(order);
  const paid = paidTotal(order);
  const refunded = refundedTotal(order);
  const rest = remaining(order);
  const refund = refundDue > 0 ? refundDue : refundDueOf(order);
  const hasRefund = refund > 0.005;
  const warrantyFree = Boolean(order?.primary_order_id && order?.warranty_active) && total <= 0.005 && !hasRefund;
  const warrantyPartial = Boolean(order?.primary_order_id && order?.warranty_active) && total > 0.005 && !hasRefund;
  const last = lastPayment(order);
  const controlsDisabled = saving || fullyPaid || closed || hasRefund;

  const employeeOptions = (employees as Array<{ id: number; full_name: string; specialization?: string }>).map((employee) => ({
    value: String(employee.id),
    label: employee.full_name,
    meta: employee.specialization,
    searchText: `${employee.full_name} ${employee.specialization ?? ''}`,
  }));

  const methodOptions = [
    { value: 'наличные', label: 'Наличные' },
    { value: 'карта', label: 'Карта' },
    { value: 'перевод', label: 'Перевод' },
  ];

  const purposeOptions = finalAllowed
    ? [
        { value: 'предоплата', label: 'Предоплата' },
        { value: 'окончательный расчёт', label: 'Окончательный расчёт' },
      ]
    : [{ value: 'предоплата', label: 'Предоплата' }];

  return (
    <div id="main">
      <div data-framer-root="" className="framer-zjcTg framer-7iLrv framer-t3mSk framer-tevE2 framer-iV8IJ framer-demigs" style={{ minHeight: "100vh", width: "auto" }}>
        <header className="framer-1ixu2fy" data-border="true" data-framer-name="Верхняя панель">
          <div className="framer-1rydl0m" data-framer-name="Логотип">
            <div className="framer-1gxwnen" data-framer-name="Знак сервиса">
              <img className="framer-5fp6J framer-b6rq4e" data-framer-name="Wrench" src="/images/wrench-white.svg" width="24" height="24" alt="Wrench" />
            </div>
            <div className="framer-171mu28" data-framer-name="СервисЦентр" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p className="framer-text framer-styles-preset-q32cj0" data-styles-preset="z2xZicNWH" dir="auto">СервисЦентр</p>
            </div>
          </div>
          <nav className="framer-xysgjo" data-framer-name="Навигация">
            <div className="framer-11dzoyz" data-border="true" data-framer-name="Заявки">
              <div className="framer-1xxwkla" data-framer-name="Заявки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "var(--token-avSssoC1_)" }}>
                  <span style={{ "--framer-text-color": "var(--token-avSssoC1_)" }} className="framer-text">Заявки</span>
                </p>
              </div>
            </div>
            <div className="framer-wou1en" data-framer-name="Статистика">
              <div className="framer-a3eapk" data-framer-name="Статистика" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "var(--token-tJTo39HtH)" }}>
                  <span style={{ "--framer-text-color": "var(--token-tJTo39HtH)" }} className="framer-text">Статистика</span>
                </p>
              </div>
            </div>
          </nav>
          <div className="framer-1k3bkia" data-framer-name="Пользователь">
            <img className="framer-kcB2D framer-1rbd1bv" data-framer-name="Bell" src="/images/bell-darkgray.svg" width="24" height="24" alt="Bell" />
            <div className="framer-3dkuyt" data-framer-name="Аватар">
              <div className="framer-f6hwes" data-framer-name="ИС" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "var(--token-avSssoC1_)" }}>
                  <span style={{ "--framer-text-color": "var(--token-avSssoC1_)" }} className="framer-text">ИС</span>
                </p>
              </div>
            </div>
            <div className="framer-vdcc7s" data-framer-name="Соколова И.П." data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Соколова И.</p>
            </div>
            <img className="framer-rjFuH framer-b2exjr" data-framer-name="Chevron Down" src="/images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
          </div>
        </header>
        <div className="framer-1w4w450" data-framer-name="Рабочая область">
          <a className="framer-1uw2sni framer-jq8lly" data-framer-name="Назад к списку" href="/">
            <img className="framer-kVQN1 framer-hkpzzc" data-framer-name="Arrow Left" src="/images/arrow-left-blue.svg" width="24" height="24" alt="Arrow Left" />
            <div className="framer-84pa9j" data-framer-name="Назад к списку" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#1677FF" }}>
                <span style={{ "--framer-text-color": "#1677FF" }} className="framer-text">Назад к списку</span>
              </p>
            </div>
          </a>
          <div className="framer-1ateq1q" data-framer-name="Оплата по заявке № 5" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
            <h1 className="framer-text framer-styles-preset-5jx31b" data-styles-preset="ocTwkoZFu" dir="auto" style={{ "--framer-text-color": "#262626" }}>
              <span style={{ "--framer-text-color": "#262626" }} className="framer-text">{`Оплата по заявке № ${order?.number ?? orderNumber ?? 5}`}</span>
            </h1>
          </div>
          <div className="framer-dslgzb" data-framer-name="Сводка и платёж">
            <div className="framer-1y5u1pk" data-framer-name="Сводка по заявке">
              <div className="framer-175cp88" data-framer-name="Сводка по заявке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "18px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                  <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "18px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-text-color": "#262626" }} className="framer-text">Сводка по заявке</span>
                </p>
              </div>
              <div className="framer-jalh74" data-framer-name="Клиент">
                <div className="framer-yshn7f" data-framer-name="Клиент" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Клиент</span>
                  </p>
                </div>
                <div className="framer-13dsf3r" data-border="true" data-framer-name="Клиент — значение">
                  <div className="framer-gxnip3" data-framer-name="Кузнецов Михаил Андреевич" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#595959" }} className="framer-text">
                      <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#595959" }} className="framer-text">{order?.client.full_name ?? '—'}</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="framer-14nfpxq" data-framer-name="Устройство">
                <div className="framer-1rp2xt9" data-framer-name="Устройство" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Устройство</span>
                  </p>
                </div>
                <div className="framer-1g1ms52" data-border="true" data-framer-name="Устройство — значение">
                  <div className="framer-x41833" data-framer-name="Apple Watch Series 8 — серийный номер GH2XW1KL08" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#595959" }} className="framer-text">
                      <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#595959" }} className="framer-text">{order ? `${order.device.model} — серийный номер ${order.device.serial_number ?? '—'}` : '—'}</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="framer-1to80r4" data-framer-name="Статус заявки">
                <div className="framer-6yijyq" data-framer-name="Статус заявки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Статус заявки</span>
                  </p>
                </div>
                <div className="framer-hazurq" data-border="true" data-framer-name={order?.status.name ?? 'Статус'} style={{ '--border-color': palette.border, backgroundColor: palette.background }}>
                  <div className="framer-1bm246" data-framer-name="Готова к выдаче" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "12px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": palette.color }} className="framer-text">
                      <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "12px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": palette.color }} className="framer-text">{order?.status.name ?? '—'}</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="framer-13qhvey" data-framer-name="Итого по работам и запчастям">
                <div className="framer-oku555" data-framer-name="Итого по работам и запчастям" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Итого по работам и запчастям</span>
                  </p>
                </div>
                <div className="framer-18v8s8h" data-border="true" data-framer-name="Итого по работам и запчастям — значение">
                  <div className="framer-1wjh5po" data-framer-name="4 750 ₽" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#595959" }} className="framer-text">
                      <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#595959" }} className="framer-text">{rub(total)}</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="framer-s2ynq2" data-framer-name="Внесено ранее">
                <div className="framer-1ry8cvj" data-framer-name="Внесено ранее" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Внесено ранее</span>
                  </p>
                </div>
                <div className="framer-gwefa3" data-border="true" data-framer-name="Внесено ранее — значение">
                  <div className="framer-o9l0b5" data-framer-name="1 000 ₽ (предоплата, карта, 19.09.2026)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#595959" }} className="framer-text">
                      <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#595959" }} className="framer-text">{last ? `${rub(paid)} (${capitalize(last.purpose)}, ${capitalize(last.payment_method)}, ${formatDateOnly(last.paid_at)})` : 'Платежей не было'}</span>
                    </p>
                  </div>
                </div>
              </div>
              {refunded > 0 ? (
                <div className="e8-refunded-note">Возвращено ранее: {rub(refunded)}</div>
              ) : null}
              <div className="framer-zd44jp" data-framer-name="Остаток к оплате">
                <div className="framer-1qnavtq" data-framer-name="Остаток к оплате" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">{hasRefund ? 'К возврату' : 'Остаток к оплате'}</span>
                  </p>
                </div>
                <div className="framer-92lh11" data-border="true" data-framer-name="Остаток к оплате — значение">
                  <div className="framer-7wokt" data-framer-name="3 750 ₽" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em", "--framer-text-color": "#1677FF" }} className="framer-text">
                      <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-text-color": "#1677FF" }} className="framer-text">{rub(hasRefund ? refund : rest)}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="framer-1w1s2ay" data-framer-name="Платёж">
              <div className="framer-1ql9c0y" data-framer-name="Платёж" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "18px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                  <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "18px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-text-color": "#262626" }} className="framer-text">Платёж</span>
                </p>
              </div>
              {hasRefund && !closed ? (
                <div className="e8-refund">
                  <div className="e8-refund-title">Возврат средств</div>
                  <div className="e8-refund-sum">К возврату: {rub(refund)}</div>
                  <div className="e8-refund-field">
                    <span>Сотрудник, оформивший возврат</span>
                    <SearchableSelect
                      options={employeeOptions}
                      value={employeeId}
                      onChange={(value) => onEmployeeChange?.(value)}
                      placeholder="Выберите сотрудника"
                      searchPlaceholder="Начните вводить ФИО"
                      disabled={refunding}
                      ariaLabel="Сотрудник, оформивший возврат"
                    />
                  </div>
                  <div className="e8-refund-field">
                    <span>Сумма возврата, ₽</span>
                    <input
                      className="new-request-control"
                      type="number"
                      min="0.01"
                      max={refund}
                      step="0.01"
                      value={refundAmount}
                      onChange={(event) => onRefundAmountChange?.(event.target.value)}
                      disabled={refunding}
                      aria-label="Сумма возврата"
                    />
                  </div>
                  <div className="e8-refund-field">
                    <span>Способ возврата</span>
                    <SearchableSelect
                      options={methodOptions}
                      value={paymentMethod}
                      onChange={(value) => onPaymentMethodChange?.(value)}
                      placeholder="Выберите способ"
                      searchPlaceholder="Начните вводить способ"
                      disabled={refunding}
                      ariaLabel="Способ возврата"
                    />
                  </div>
                  <div
                    className={`e8-refund-save repair-clickable${refunding ? ' e8-save-disabled' : ''}`}
                    role="button"
                    tabIndex={refunding ? -1 : 0}
                    aria-disabled={refunding}
                    onClick={() => {
                      if (!refunding) {
                        onRefund?.();
                      }
                    }}
                  >
                    {refunding ? 'Возврат…' : 'Вернуть средства'}
                  </div>
                </div>
              ) : null}
              {formError ? <div className="e8-form-error" role="alert">{formError}</div> : null}
              {closed ? (
                <div className="e8-closed" role="status">
                  Заявка закрыта: оплата недоступна.
                </div>
              ) : warrantyFree ? (
                <div className="e8-warranty" role="status">
                  Гарантийный случай: оплата не требуется.
                </div>
              ) : fullyPaid ? (
                <div className="e8-paid" role="status">
                  Оплачено полностью. Дополнительный платёж не требуется.
                </div>
              ) : null}
              {warrantyPartial ? (
                <div className="e8-warranty-partial" role="status">
                  Гарантийные позиции не оплачиваются; остальные услуги включены в счёт.
                </div>
              ) : null}
              <div className="framer-4u32qu" data-framer-name="Заявка">
                <div className="framer-worurt" data-framer-name="Заявка" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Заявка</span>
                  </p>
                </div>
                <div className="framer-1skhhxy" data-border="true" data-framer-name="Заявка — значение">
                  <div className="framer-ltu1bd" data-framer-name="Заявка № 5 — Кузнецов Михаил Андреевич" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#595959" }} className="framer-text">
                      <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#595959" }} className="framer-text">{`Заявка № ${order?.number ?? orderNumber ?? 5} — ${order?.client.full_name ?? '—'}`}</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="framer-1c2wtji" data-framer-name="Дата и время платежа">
                <div className="framer-19pm9n2" data-framer-name="Дата и время платежа" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Дата и время платежа</span>
                  </p>
                </div>
                <div className="framer-1rg2ode" data-border="true" data-framer-name="Дата и время платежа — значение">
                  <div className="framer-e43sj6" data-framer-name="10.11.2026 14:40" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#595959" }} className="framer-text">
                      <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#595959" }} className="framer-text">{formatDateTime(new Date().toISOString())}</span>
                    </p>
                  </div>
                </div>
                <div className="framer-1h8zssi" data-framer-name="подставляется автоматически при сохранении" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "12px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#8C8C8C" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "12px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#8C8C8C" }} className="framer-text">подставляется автоматически при сохранении</span>
                  </p>
                </div>
              </div>
              <div className="framer-7d47ft" data-framer-name="Сотрудник, принявший оплату *">
                <div className="framer-orwox7" data-framer-name="Сотрудник, принявший оплату *" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Сотрудник, принявший оплату *</span>
                  </p>
                </div>
                <div className="framer-1lx9i8s e8-field" data-border="true" data-framer-name="Сотрудник, принявший оплату * — значение">
                  <SearchableSelect
                    options={employeeOptions}
                    value={employeeId}
                    onChange={(value) => onEmployeeChange?.(value)}
                    placeholder="Выберите сотрудника"
                    searchPlaceholder="Начните вводить ФИО или специализацию"
                    disabled={controlsDisabled}
                    ariaLabel="Сотрудник, принявший оплату"
                  />
                </div>
              </div>
              <div className="framer-1w24pcp" data-framer-name="Сумма, ₽ *">
                <div className="framer-15zxgig" data-framer-name="Сумма, ₽ *" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Сумма, ₽ *</span>
                  </p>
                </div>
                <div className="framer-nimz7t e8-field" data-border="true" data-framer-name="Сумма, ₽ * — значение">
                  <input
                    className="new-request-control"
                    type="number"
                    min="0.01"
                    max={maxAmount}
                    step="0.01"
                    value={amount}
                    onChange={(event) => onAmountChange?.(event.target.value)}
                    disabled={controlsDisabled}
                    aria-label="Сумма платежа"
                  />
                </div>
                <div className="framer-b2xcw5" data-framer-name="подставлен остаток к оплате; сумму можно изменить" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "12px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#8C8C8C" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "12px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#8C8C8C" }} className="framer-text">подставлен остаток к оплате; сумму можно изменить</span>
                  </p>
                </div>
              </div>
              <div className="framer-9d87y8" data-framer-name="Способ оплаты *">
                <div className="framer-v4q188" data-framer-name="Способ оплаты *" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Способ оплаты *</span>
                  </p>
                </div>
                <div className="framer-1mfm1y7 e8-field" data-border="true" data-framer-name="Способ оплаты * — значение">
                  <SearchableSelect
                    options={methodOptions}
                    value={paymentMethod}
                    onChange={(value) => onPaymentMethodChange?.(value)}
                    placeholder="Выберите способ"
                    searchPlaceholder="Начните вводить способ оплаты"
                    disabled={controlsDisabled}
                    ariaLabel="Способ оплаты"
                  />
                </div>
              </div>
              <div className="framer-a1nnh" data-framer-name="Назначение платежа *">
                <div className="framer-idi9en" data-framer-name="Назначение платежа *" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">Назначение платежа *</span>
                  </p>
                </div>
                <div className="framer-1zai1o e8-field" data-border="true" data-framer-name="Назначение платежа * — значение">
                  <SearchableSelect
                    options={purposeOptions}
                    value={purpose}
                    onChange={(value) => onPurposeChange?.(value)}
                    placeholder="Выберите назначение"
                    searchPlaceholder="Начните вводить назначение"
                    disabled={controlsDisabled}
                    ariaLabel="Назначение платежа"
                  />
                </div>
                {!finalAllowed ? (
                  <div className="e8-hint">
                    Окончательный расчёт доступен только для заявки в статусе «Готова к выдаче».
                  </div>
                ) : null}
              </div>
              <div className="framer-18puq60" data-framer-name="Действия">
                <div
                  className={`framer-15dp8ga repair-clickable${controlsDisabled ? ' e8-save-disabled' : ''}`}
                  data-framer-name="Сохранить"
                  role="button"
                  tabIndex={controlsDisabled ? -1 : 0}
                  aria-disabled={controlsDisabled}
                  onClick={() => {
                    if (!controlsDisabled) {
                      onSave?.();
                    }
                  }}
                >
                  <div className="framer-6d1rqw" data-framer-name="Сохранить" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#FFFFFF" }}>
                      <span style={{ "--framer-text-color": "#FFFFFF" }} className="framer-text">{saving ? 'Сохранение…' : 'Сохранить'}</span>
                    </p>
                  </div>
                </div>
                <a className="framer-197m1qi framer-jq8lly" data-border="true" data-framer-name="Отмена" href="/">
                  <div className="framer-rzopl7" data-framer-name="Отмена" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#262626" }}>
                      <span style={{ "--framer-text-color": "#262626" }} className="framer-text">Отмена</span>
                    </p>
                  </div>
                </a>
                {fullyPaid || closed ? (
                  <a className="e8-back-link" href={`/repair-orders/${order?.id}/edit`}>
                    Вернуться к заявке
                  </a>
                ) : null}
              </div>
            </div>
          </div>
          <div className="framer-13a919q" data-framer-name="История оплат по заявке">
            <div className="framer-1otuw8f" data-framer-name="История оплат по заявке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "18px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "18px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-text-color": "#262626" }} className="framer-text">История оплат по заявке</span>
              </p>
            </div>
            <div className="framer-nawvtl" data-border="true" data-framer-name="Таблица оплат">
              <div className="framer-19mnosd" data-border="true" data-framer-name="Заголовок таблицы">
                <div className="framer-hkfbjw" data-framer-name="Дата и время" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-text-color": "#262626" }} className="framer-text">Дата и время</span>
                  </p>
                </div>
                <div className="framer-1y79vza" data-framer-name="Сумма" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-text-color": "#262626" }} className="framer-text">Сумма</span>
                  </p>
                </div>
                <div className="framer-1jsiw5p" data-framer-name="Способ оплаты" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-text-color": "#262626" }} className="framer-text">Способ оплаты</span>
                  </p>
                </div>
                <div className="framer-1t947io" data-framer-name="Назначение" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-text-color": "#262626" }} className="framer-text">Назначение</span>
                  </p>
                </div>
                <div className="framer-19e480s" data-framer-name="Принял сотрудник" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p dir="auto" style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                    <span style={{ "--font-selector": "SW50ZXItTWVkaXVt", "--framer-font-family": "\"Inter\"", "--framer-font-size": "13px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "500", "--framer-text-color": "#262626" }} className="framer-text">Принял сотрудник</span>
                  </p>
                </div>
              </div>
              {payments.map((payment, index) => (
                  <div key={`${payment.payment_id}-${index}`} className="framer-1m7a9ga" data-framer-name="Оплата">
                    <div className="framer-14wzhi2" data-framer-name={formatDateTime(payment.paid_at)} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                        <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">{formatDateTime(payment.paid_at)}</span>
                      </p>
                    </div>
                    <div className="framer-5pbx9e" data-framer-name={rub(payment.amount)} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                        <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">{rub(payment.amount)}</span>
                      </p>
                    </div>
                    <div className="framer-dnsfkd" data-framer-name={payment.payment_method} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                        <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">{capitalize(payment.payment_method)}</span>
                      </p>
                    </div>
                    <div className="framer-4qyac2" data-framer-name={payment.purpose} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                        <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">{capitalize(payment.purpose)}</span>
                      </p>
                    </div>
                    <div className="framer-kgodvn" data-framer-name={payment.employee?.full_name ?? '—'} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#262626" }} className="framer-text">
                        <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "14px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#262626" }} className="framer-text">{payment.employee?.full_name ?? '—'}</span>
                      </p>
                    </div>
                  </div>
                ))}
                {refunds.map((refundRow, index) => (
                  <div key={`refund-${refundRow.refund_id}-${index}`} className="framer-1m7a9ga e8-refund-row" data-framer-name="Возврат">
                    <div className="framer-14wzhi2" data-framer-component-type="RichTextContainer">
                      <p className="framer-text"><span className="framer-text">{formatDateTime(refundRow.refunded_at)}</span></p>
                    </div>
                    <div className="framer-5pbx9e" data-framer-component-type="RichTextContainer">
                      <p className="framer-text"><span className="framer-text e8-refund-amount">−{rub(refundRow.amount)}</span></p>
                    </div>
                    <div className="framer-dnsfkd" data-framer-component-type="RichTextContainer">
                      <p className="framer-text"><span className="framer-text">{capitalize(refundRow.refund_method)}</span></p>
                    </div>
                    <div className="framer-4qyac2" data-framer-component-type="RichTextContainer">
                      <p className="framer-text"><span className="framer-text">Возврат</span></p>
                    </div>
                    <div className="framer-kgodvn" data-framer-component-type="RichTextContainer">
                      <p className="framer-text"><span className="framer-text">{refundRow.employee?.full_name ?? '—'}</span></p>
                    </div>
                  </div>
                ))}
            </div>
            <div className="framer-fcwmi" data-framer-name="После сохранения новый платёж появится в этой таблице" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p dir="auto" style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "12px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-line-height": "1.5em", "--framer-text-color": "#8C8C8C" }} className="framer-text">
                <span style={{ "--font-selector": "SW50ZXI=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "12px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "400", "--framer-text-color": "#8C8C8C" }} className="framer-text">После сохранения новый платёж появится в этой таблице</span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div id="overlay"></div>
    </div>
  );
}
