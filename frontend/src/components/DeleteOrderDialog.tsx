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
  const related = counts
    ? counts.performed_work + counts.installed_part + counts.payment + counts.warranty_orders
    : 0;

  return (
    <div className="new-request-modal" role="dialog" aria-modal="true" aria-labelledby="delete-order-title">
      <div className="new-request-modal-card delete-order-dialog">
        <h2 id="delete-order-title">
          {preview ? `Удалить заявку № ${preview.number}?` : 'Удаление заявки'}
        </h2>

        {loading ? <p className="new-request-hint">Считаем связанные записи…</p> : null}
        {error ? <div className="new-request-banner" role="alert">{error}</div> : null}

        {preview ? (
          <>
            <div className="delete-order-record">
              <p><strong>Клиент:</strong> {preview.client.full_name}</p>
              <p>
                <strong>Устройство:</strong> {preview.device.model}
                {preview.device.serial_number ? ` — ${preview.device.serial_number}` : ''}
              </p>
              <p><strong>Статус:</strong> {preview.status.name}</p>
            </div>

            {counts ? (
              related > 0 ? (
                <div className="delete-order-consequences">
                  <p>Вместе с заявкой будут удалены:</p>
                  <ul>
                    <li>{counts.performed_work} выполненных работ;</li>
                    <li>{counts.installed_part} установленных запчастей;</li>
                    <li>{counts.payment} платежей.</li>
                  </ul>
                  {counts.warranty_orders > 0 ? (
                    <p className="delete-order-warning">
                      Гарантийные обращения ({counts.warranty_orders} шт.) потеряют ссылку на первичную
                      заявку, но не будут удалены.
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="new-request-hint">Связанных записей нет.</p>
              )
            ) : null}

            <p className="delete-order-irreversible">Действие необратимо.</p>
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
            {deleting ? 'Удаление…' : 'Удалить'}
          </button>
        </div>
      </div>
    </div>
  );
}
