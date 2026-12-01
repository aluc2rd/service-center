import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { dictionariesApi } from '../api/dictionariesApi';
import { repairOrdersApi } from '../api/repairOrdersApi';
import type {
  EmployeeItem,
  PartItem,
  Payment,
  PerformedWork,
  RepairOrderDetail,
  WorkTypeItem,
} from '../api/types';
import { formatDate, formatDateOnly } from '../utils/formatters';
import '../design/styles/editDetails.css';

interface Props {
  order: RepairOrderDetail;
  employees: EmployeeItem[];
  onChanged: () => void;
}

type WorkDraft = {
  work_type_id: string;
  performed_on: string;
  actual_hours: string;
  price_at_work: string;
  note: string;
};

type PartDraft = {
  part_id: string;
  qty: string;
  price_at_install: string;
  installed_on: string;
};

type PaymentDraft = {
  employee_id: string;
  amount: string;
  payment_method: string;
  purpose: string;
  paid_at: string;
};

type Editor =
  | { kind: 'work'; mode: 'create' | 'edit'; oldKey?: number; draft: WorkDraft }
  | { kind: 'part'; mode: 'create' | 'edit'; oldKey?: number; draft: PartDraft }
  | { kind: 'payment'; mode: 'create' | 'edit'; oldKey?: number; draft: PaymentDraft };

const rub = (value: string | number | null | undefined): string => {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? `${number.toLocaleString('ru-RU')} ₽` : '—';
};

const today = () => new Date().toISOString().slice(0, 10);

const emptyWork = (): WorkDraft => ({
  work_type_id: '',
  performed_on: today(),
  actual_hours: '1',
  price_at_work: '0',
  note: '',
});

const emptyPart = (): PartDraft => ({
  part_id: '',
  qty: '1',
  price_at_install: '0',
  installed_on: today(),
});

const emptyPayment = (employees: EmployeeItem[]): PaymentDraft => ({
  employee_id: employees[0] ? String(employees[0].id) : '',
  amount: '0',
  payment_method: 'карта',
  purpose: 'окончательный расчёт',
  paid_at: today(),
});

const workDraft = (work: PerformedWork): WorkDraft => ({
  work_type_id: String(work.work_type_id),
  performed_on: work.performed_on.slice(0, 10),
  actual_hours: work.actual_hours ?? '1',
  price_at_work: work.price,
  note: work.note ?? '',
});

const partDraft = (part: RepairOrderDetail['parts'][number]): PartDraft => ({
  part_id: String(part.part_id),
  qty: String(part.qty),
  price_at_install: part.price,
  installed_on: part.installed_on.slice(0, 10),
});

const paymentDraft = (payment: Payment): PaymentDraft => ({
  employee_id: payment.employee ? String(payment.employee.id) : '',
  amount: payment.amount,
  payment_method: payment.payment_method,
  purpose: payment.purpose,
  paid_at: payment.paid_at.slice(0, 10),
});

export default function OrderDetailsSection({ order, employees, onChanged }: Props) {
  const [workTypes, setWorkTypes] = useState<WorkTypeItem[]>([]);
  const [parts, setParts] = useState<PartItem[]>([]);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([dictionariesApi.getWorkTypes(), dictionariesApi.getParts()])
      .then(([workTypeList, partList]) => {
        setWorkTypes(workTypeList);
        setParts(partList);
      })
      .catch(() => setError('Не удалось загрузить справочники работ и запчастей.'));
  }, []);

  const totals = order.totals ?? { works_total: '0', parts_total: '0', paid_total: '0' };
  const total = Number(totals.works_total) + Number(totals.parts_total);
  const due = total - Number(totals.paid_total);

  const save = async () => {
    if (!editor || saving) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (editor.kind === 'work') {
        const payload = {
          work_type_id: Number(editor.draft.work_type_id),
          performed_on: editor.draft.performed_on,
          actual_hours: Number(editor.draft.actual_hours),
          price_at_work: Number(editor.draft.price_at_work),
          note: editor.draft.note.trim() || null,
        };

        if (editor.mode === 'edit' && editor.oldKey !== undefined) {
          await repairOrdersApi.updateWork(order.id, editor.oldKey, payload);
        } else {
          await repairOrdersApi.addWork(order.id, payload);
        }
      } else if (editor.kind === 'part') {
        const payload = {
          part_id: Number(editor.draft.part_id),
          qty: Number(editor.draft.qty),
          price_at_install: Number(editor.draft.price_at_install),
          installed_on: editor.draft.installed_on,
        };

        if (editor.mode === 'edit' && editor.oldKey !== undefined) {
          await repairOrdersApi.updatePart(order.id, editor.oldKey, payload);
        } else {
          await repairOrdersApi.addPart(order.id, payload);
        }
      } else {
        const payload = {
          employee_id: Number(editor.draft.employee_id),
          amount: Number(editor.draft.amount),
          payment_method: editor.draft.payment_method,
          purpose: editor.draft.purpose,
          paid_at: editor.draft.paid_at || null,
        };

        if (editor.mode === 'edit' && editor.oldKey !== undefined) {
          await repairOrdersApi.updatePayment(order.id, editor.oldKey, payload);
        } else {
          await repairOrdersApi.addPayment(order.id, payload);
        }
      }

      setEditor(null);
      onChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Не удалось сохранить запись.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (kind: 'work' | 'part' | 'payment', key: number) => {
    const label = kind === 'work' ? 'работу' : kind === 'part' ? 'запчасть' : 'платёж';
    if (!window.confirm(`Удалить ${label}?`) || saving) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (kind === 'work') {
        await repairOrdersApi.deleteWork(order.id, key);
      } else if (kind === 'part') {
        await repairOrdersApi.deletePart(order.id, key);
      } else {
        await repairOrdersApi.deletePayment(order.id, key);
      }
      onChanged();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Не удалось удалить запись.');
    } finally {
      setSaving(false);
    }
  };

  const renderError = () => (error ? <div className="new-request-banner" role="alert">{error}</div> : null);

  return (
    <section className="edit-details" aria-labelledby="edit-details-title">
      <h2 id="edit-details-title" className="edit-details-title">Детали заявки</h2>
      {renderError()}

      <div className="edit-details-block">
        <div className="edit-details-heading">
          <h3>Выполненные работы</h3>
          <div className="edit-details-heading-actions">
            <span>{rub(totals.works_total)}</span>
            <button
              type="button"
              className="edit-details-add"
              onClick={() => setEditor({ kind: 'work', mode: 'create', draft: emptyWork() })}
            >
              + Добавить работу
            </button>
          </div>
        </div>

        {editor?.kind === 'work' ? (
          <div className="edit-details-editor">
            <div className="edit-details-editor-grid">
              <label className="edit-details-field">
                <span>Работа</span>
                <select
                  value={editor.draft.work_type_id}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                    const workType = workTypes.find((item) => String(item.id) === event.target.value);
                    setEditor({
                      ...editor,
                      draft: {
                        ...editor.draft,
                        work_type_id: event.target.value,
                        price_at_work: workType?.price ?? editor.draft.price_at_work,
                        actual_hours: workType?.norm_hours ?? editor.draft.actual_hours,
                      },
                    });
                  }}
                >
                  <option value="">Выберите работу</option>
                  {workTypes.map((workType) => (
                    <option key={workType.id} value={workType.id}>{workType.name}</option>
                  ))}
                </select>
              </label>
              <label className="edit-details-field">
                <span>Дата выполнения</span>
                <input
                  type="date"
                  value={editor.draft.performed_on}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, performed_on: event.target.value } })}
                />
              </label>
              <label className="edit-details-field">
                <span>Часы</span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editor.draft.actual_hours}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, actual_hours: event.target.value } })}
                />
              </label>
              <label className="edit-details-field">
                <span>Цена</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editor.draft.price_at_work}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, price_at_work: event.target.value } })}
                />
              </label>
              <label className="edit-details-field edit-details-field--wide">
                <span>Примечание</span>
                <input
                  value={editor.draft.note}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, note: event.target.value } })}
                />
              </label>
            </div>
            <div className="edit-details-editor-actions">
              <button type="button" className="new-request-primary" onClick={save} disabled={saving}>
                {saving ? 'Сохранение…' : 'Сохранить'}
              </button>
              <button type="button" className="new-request-secondary" onClick={() => setEditor(null)} disabled={saving}>
                Отмена
              </button>
            </div>
          </div>
        ) : null}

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
                  <th>Действия</th>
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
                    <td className="edit-details-actions">
                      <button
                        type="button"
                        className="edit-details-action"
                        onClick={() => setEditor({ kind: 'work', mode: 'edit', oldKey: work.work_type_id, draft: workDraft(work) })}
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        className="edit-details-action edit-details-action--danger"
                        onClick={() => remove('work', work.work_type_id)}
                      >
                        Удалить
                      </button>
                    </td>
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
          <div className="edit-details-heading-actions">
            <span>{rub(totals.paid_total)}</span>
            <button
              type="button"
              className="edit-details-add"
              onClick={() => setEditor({ kind: 'payment', mode: 'create', draft: emptyPayment(employees) })}
            >
              + Добавить оплату
            </button>
          </div>
        </div>

        {editor?.kind === 'payment' ? (
          <div className="edit-details-editor">
            <div className="edit-details-editor-grid">
              <label className="edit-details-field">
                <span>Сумма</span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editor.draft.amount}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, amount: event.target.value } })}
                />
              </label>
              <label className="edit-details-field">
                <span>Дата</span>
                <input
                  type="date"
                  value={editor.draft.paid_at}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, paid_at: event.target.value } })}
                />
              </label>
              <label className="edit-details-field">
                <span>Способ</span>
                <select
                  value={editor.draft.payment_method}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, payment_method: event.target.value } })}
                >
                  <option value="наличные">наличные</option>
                  <option value="карта">карта</option>
                  <option value="перевод">перевод</option>
                </select>
              </label>
              <label className="edit-details-field">
                <span>Назначение</span>
                <select
                  value={editor.draft.purpose}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, purpose: event.target.value } })}
                >
                  <option value="предоплата">предоплата</option>
                  <option value="окончательный расчёт">окончательный расчёт</option>
                </select>
              </label>
              <label className="edit-details-field edit-details-field--wide">
                <span>Сотрудник</span>
                <select
                  value={editor.draft.employee_id}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, employee_id: event.target.value } })}
                >
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>{employee.full_name}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="edit-details-editor-actions">
              <button type="button" className="new-request-primary" onClick={save} disabled={saving}>
                {saving ? 'Сохранение…' : 'Сохранить'}
              </button>
              <button type="button" className="new-request-secondary" onClick={() => setEditor(null)} disabled={saving}>
                Отмена
              </button>
            </div>
          </div>
        ) : null}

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
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {order.payments.map((payment) => (
                  <tr key={payment.payment_id}>
                    <td>{formatDate(payment.paid_at)}</td>
                    <td>{rub(payment.amount)}</td>
                    <td>{payment.payment_method}</td>
                    <td>{payment.purpose || '—'}</td>
                    <td className="edit-details-actions">
                      <button
                        type="button"
                        className="edit-details-action"
                        onClick={() => setEditor({ kind: 'payment', mode: 'edit', oldKey: payment.payment_id, draft: paymentDraft(payment) })}
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        className="edit-details-action edit-details-action--danger"
                        onClick={() => remove('payment', payment.payment_id)}
                      >
                        Удалить
                      </button>
                    </td>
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
          <div className="edit-details-heading-actions">
            <span>{rub(totals.parts_total)}</span>
            <button
              type="button"
              className="edit-details-add"
              onClick={() => setEditor({ kind: 'part', mode: 'create', draft: emptyPart() })}
            >
              + Добавить запчасть
            </button>
          </div>
        </div>

        {editor?.kind === 'part' ? (
          <div className="edit-details-editor">
            <div className="edit-details-editor-grid">
              <label className="edit-details-field edit-details-field--wide">
                <span>Запчасть</span>
                <select
                  value={editor.draft.part_id}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                    const part = parts.find((item) => String(item.id) === event.target.value);
                    setEditor({
                      ...editor,
                      draft: {
                        ...editor.draft,
                        part_id: event.target.value,
                        price_at_install: part?.price ?? editor.draft.price_at_install,
                      },
                    });
                  }}
                >
                  <option value="">Выберите запчасть</option>
                  {parts.map((part) => (
                    <option key={part.id} value={part.id}>{part.name} — {part.article}</option>
                  ))}
                </select>
              </label>
              <label className="edit-details-field">
                <span>Количество</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={editor.draft.qty}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, qty: event.target.value } })}
                />
              </label>
              <label className="edit-details-field">
                <span>Цена</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editor.draft.price_at_install}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, price_at_install: event.target.value } })}
                />
              </label>
              <label className="edit-details-field">
                <span>Дата установки</span>
                <input
                  type="date"
                  value={editor.draft.installed_on}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setEditor({ ...editor, draft: { ...editor.draft, installed_on: event.target.value } })}
                />
              </label>
            </div>
            <div className="edit-details-editor-actions">
              <button type="button" className="new-request-primary" onClick={save} disabled={saving}>
                {saving ? 'Сохранение…' : 'Сохранить'}
              </button>
              <button type="button" className="new-request-secondary" onClick={() => setEditor(null)} disabled={saving}>
                Отмена
              </button>
            </div>
          </div>
        ) : null}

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
                  <th>Действия</th>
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
                    <td className="edit-details-actions">
                      <button
                        type="button"
                        className="edit-details-action"
                        onClick={() => setEditor({ kind: 'part', mode: 'edit', oldKey: part.part_id, draft: partDraft(part) })}
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        className="edit-details-action edit-details-action--danger"
                        onClick={() => remove('part', part.part_id)}
                      >
                        Удалить
                      </button>
                    </td>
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
