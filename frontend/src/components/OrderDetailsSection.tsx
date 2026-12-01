import type { RepairOrderDetail } from '../api/types';
import { formatDate, formatDateOnly } from '../utils/formatters';
import '../design/styles/editDetails.css';

interface Props {
  order: RepairOrderDetail;
}

const rub = (value: string | number | null | undefined): string => {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? `${number.toLocaleString('ru-RU')} ₽` : '—';
};

export default function OrderDetailsSection({ order }: Props) {
  const totals = order.totals ?? {
    works_total: '0',
    parts_total: '0',
    paid_total: '0',
  };
  const total = Number(totals.works_total) + Number(totals.parts_total);
  const due = total - Number(totals.paid_total);

  return (
    <section className="edit-details" aria-labelledby="edit-details-title">
      <h2 id="edit-details-title" className="edit-details-title">Детали заявки</h2>

      <div className="edit-details-block">
        <div className="edit-details-heading">
          <h3>Выполненные работы</h3>
          <span>{rub(totals.works_total)}</span>
        </div>
        {order.works.length === 0 ? (
          <p className="edit-details-empty">Работы пока не добавлены.</p>
        ) : (
          <div className="edit-details-table-wrap">
            <table className="edit-details-table">
              <thead>
                <tr>
                  <th>Работа</th>
                  <th>Дата</th>
                  <th>Часы</th>
                  <th>Цена</th>
                  <th>Примечание</th>
                </tr>
              </thead>
              <tbody>
                {order.works.map((work) => (
                  <tr key={`${work.work_type_id}-${work.performed_on}`}>
                    <td>{work.name}</td>
                    <td>{formatDateOnly(work.performed_on)}</td>
                    <td>{work.actual_hours ?? '—'}</td>
                    <td>{rub(work.price)}</td>
                    <td>{work.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="edit-details-block">
        <div className="edit-details-heading">
          <h3>Оплата</h3>
          <span>{rub(totals.paid_total)}</span>
        </div>
        {order.payments.length === 0 ? (
          <p className="edit-details-empty">Оплата не внесена.</p>
        ) : (
          <div className="edit-details-table-wrap">
            <table className="edit-details-table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Сумма</th>
                  <th>Способ</th>
                  <th>Назначение</th>
                </tr>
              </thead>
              <tbody>
                {order.payments.map((payment) => (
                  <tr key={payment.payment_id}>
                    <td>{formatDate(payment.paid_at)}</td>
                    <td>{rub(payment.amount)}</td>
                    <td>{payment.payment_method}</td>
                    <td>{payment.purpose || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="edit-details-block">
        <div className="edit-details-heading">
          <h3>Установленные запчасти</h3>
          <span>{rub(totals.parts_total)}</span>
        </div>
        {order.parts.length === 0 ? (
          <p className="edit-details-empty">Запчасти пока не установлены.</p>
        ) : (
          <div className="edit-details-table-wrap">
            <table className="edit-details-table">
              <thead>
                <tr>
                  <th>Запчасть</th>
                  <th>Артикул</th>
                  <th>Кол-во</th>
                  <th>Цена</th>
                  <th>Дата</th>
                  <th>Сумма</th>
                </tr>
              </thead>
              <tbody>
                {order.parts.map((part) => (
                  <tr key={`${part.part_id}-${part.installed_on}`}>
                    <td>{part.name}</td>
                    <td>{part.article}</td>
                    <td>{part.qty}</td>
                    <td>{rub(part.price)}</td>
                    <td>{formatDateOnly(part.installed_on)}</td>
                    <td>{rub(part.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="edit-details-total">
        <span>Работы: {rub(totals.works_total)}</span>
        <span>Запчасти: {rub(totals.parts_total)}</span>
        <strong>Итого по заявке: {rub(total)}</strong>
        <span>Оплачено: {rub(totals.paid_total)}</span>
        <span>К оплате: {rub(due)}</span>
      </div>
    </section>
  );
}
