import type { DeletePreview } from '../api/repairOrdersApi';
import '../design/styles/newRequest.css';
import '../design/styles/deleteOrderDialog.css';

interface Props {
  preview: DeletePreview | null;
  loading: boolean;
  error: string | null;
  deleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteOrderDialog({
  preview,
  loading,
  error,
  deleting,
  onConfirm,
  onCancel,
}: Props) {
  const counts = preview?.counts;
  const refundCount = counts?.refund ?? 0;
  const related = counts
    ? counts.performed_work + counts.installed_part + counts.payment + refundCount + counts.warranty_orders
    : 0;
  const paymentTotal = counts ? Number(counts.payment_total) : 0;
  const warrantyNumbers = counts?.warranty_numbers ?? [];

  const plural = (value: number, one: string, few: string, many: string) => {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  };

  const worksLabel = counts
    ? `${counts.performed_work} ${plural(counts.performed_work, 'выполненная работа', 'выполненные работы', 'выполненных работ')}`
    : '';
  const partsLabel = counts
    ? `${counts.installed_part} ${plural(counts.installed_part, 'установленная запчасть', 'установленные запчасти', 'установленных запчастей')}`
    : '';
  const paymentsLabel = counts
    ? `${counts.payment} ${plural(counts.payment, 'платёж', 'платежа', 'платежей')}${counts.payment > 0 ? ` на сумму ${paymentTotal.toLocaleString('ru-RU')} ₽` : ''}`
    : '';
  const refundsLabel = refundCount > 0
    ? `${refundCount} ${plural(refundCount, 'возврат', 'возврата', 'возвратов')}`
    : '';

  const warrantyLabel = warrantyNumbers.length > 1
    ? `Гарантийные заявки № ${warrantyNumbers.join(', ')} сохранят ссылку на первичную заявку.`
    : `Гарантийная заявка № ${warrantyNumbers[0] ?? ''} сохранит ссылку на первичную заявку.`;

  return (
    <div className="new-request-modal" role="dialog" aria-modal="true" aria-labelledby="delete-order-title">
      <div className="new-request-modal-card delete-order-dialog">
        <button
          type="button"
          className="new-request-modal-close"
          onClick={onCancel}
          aria-label="Закрыть"
          disabled={deleting}
        >
          ×
        </button>
        <h2 id="delete-order-title">
          <span className="delete-order-icon" aria-hidden="true">!</span>
          Скрыть заявку
        </h2>

        {loading ? <p className="new-request-hint">Считаем связанные записи…</p> : null}
        {error ? <div className="new-request-banner" role="alert">{error}</div> : null}

        {preview ? (
          <>
            <p className="delete-order-question">
              Заявка № {preview.number} (клиент: {preview.client.full_name},
              устройство: {preview.device.model}
              {preview.device.serial_number ? `, серийный номер ${preview.device.serial_number}` : ''}) будет скрыта из списка.
              Физического удаления нет: все данные останутся в БД.
            </p>

            {counts ? (
              related > 0 ? (
                <div className="delete-order-consequences">
                  <p>Вместе с заявкой будут скрыты, но сохранены в БД:</p>
                  <ul>
                    <li>{worksLabel};</li>
                    <li>{partsLabel};</li>
                    <li>{paymentsLabel}.</li>
                    {refundsLabel ? <li>{refundsLabel}.</li> : null}
                  </ul>
                  {counts.warranty_orders > 0 ? (
                    <p className="delete-order-warning">{warrantyLabel}</p>
                  ) : null}
                </div>
              ) : (
                <p className="new-request-hint">Связанных записей нет.</p>
              )
            ) : null}

            <p className="delete-order-restrict-hint">
              Клиент, устройство и принявший сотрудник не удаляются: заявка ссылается на них.
              Гарантийные сроки и история сохраняются.
            </p>
          </>
        ) : null}

        <div className="new-request-modal-actions">
          <button type="button" className="new-request-secondary" onClick={onCancel} disabled={deleting}>
            Отмена
          </button>
          <button
            type="button"
            className="delete-order-confirm"
            onClick={onConfirm}
            disabled={deleting || loading || Boolean(error) || !preview}
          >
            {deleting ? 'Скрытие…' : 'Скрыть'}
          </button>
        </div>
      </div>
    </div>
  );
}
