import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { dictionariesApi } from '../api/dictionariesApi';
import { repairOrdersApi } from '../api/repairOrdersApi';
import type { EmployeeItem } from '../api/types';
import PaymentDesign from '../design/PaymentDesign';
import { useRepairOrder } from '../hooks/useRepairOrder';

const remainingToPay = (order: { totals?: { works_total?: string; parts_total?: string; paid_total?: string } } | null): number => {
  if (!order?.totals) {
    return 0;
  }

  const total = Number(order.totals.works_total ?? 0) + Number(order.totals.parts_total ?? 0);
  return Math.max(total - Number(order.totals.paid_total ?? 0), 0);
};

export default function PaymentPage() {
  const { id } = useParams();
  const orderNumber = Number(id);
  const { order, loading, error, refresh } = useRepairOrder(id);

  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [employeeId, setEmployeeId] = useState('');
  const [amount, setAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('карта');
  const [purpose, setPurpose] = useState('окончательный расчёт');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    dictionariesApi.getEmployees()
      .then((list) => {
        setEmployees(list);
        if (list[0]) {
          setEmployeeId((current) => current || String(list[0].id));
        }
      })
      .catch(() => setFormError('Не удалось загрузить список сотрудников.'));
  }, []);

  useEffect(() => {
    if (!order) {
      return;
    }

    setEmployeeId(String(order.accepted_employee.id));
    setAmount(remainingToPay(order).toFixed(2));
    const lastPayment = order.payments[order.payments.length - 1];
    setPaymentMethod(lastPayment?.payment_method ?? 'карта');
    setPurpose(order.payments.length === 0 ? 'предоплата' : 'окончательный расчёт');
  }, [order]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const save = async () => {
    if (!order || saving) {
      return;
    }

    const numericAmount = Number(amount);

    if (!employeeId) {
      setFormError('Выберите сотрудника, принявшего оплату.');
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Сумма платежа должна быть больше нуля.');
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      await repairOrdersApi.addPayment(order.id, {
        employee_id: Number(employeeId),
        amount: numericAmount,
        payment_method: paymentMethod,
        purpose,
      });
      setNotice('Платёж сохранён.');
      refresh();
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : 'Не удалось сохранить платёж.');
    } finally {
      setSaving(false);
    }
  };

  const message = error ?? notice;

  return (
    <>
      <PaymentDesign
        orderNumber={Number.isFinite(orderNumber) && orderNumber > 0 ? orderNumber : undefined}
        order={order}
        loading={loading}
        error={error}
        employees={employees}
        employeeId={employeeId}
        amount={amount}
        paymentMethod={paymentMethod}
        purpose={purpose}
        saving={saving}
        formError={formError}
        onEmployeeChange={setEmployeeId}
        onAmountChange={setAmount}
        onPaymentMethodChange={setPaymentMethod}
        onPurposeChange={setPurpose}
        onSave={save}
      />
      {message ? (
        <div className={`repair-toast${error ? ' repair-toast--error' : ''}`} role="status" aria-live="polite">
          {message}
        </div>
      ) : null}
    </>
  );
}
