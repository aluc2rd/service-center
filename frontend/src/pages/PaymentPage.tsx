import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { dictionariesApi } from '../api/dictionariesApi';
import { repairOrdersApi } from '../api/repairOrdersApi';
import type { EmployeeItem } from '../api/types';
import PaymentDesign from '../design/PaymentDesign';
import { useRepairOrder } from '../hooks/useRepairOrder';

const orderTotal = (order: { totals?: { works_total?: string; parts_total?: string } } | null): number => {
  if (!order?.totals) {
    return 0;
  }

  return Number(order.totals.works_total ?? 0) + Number(order.totals.parts_total ?? 0);
};

const netPaidTotal = (order: { totals?: { paid_total?: string; refunded_total?: string } } | null): number => {
  if (!order?.totals) {
    return 0;
  }

  return Number(order.totals.paid_total ?? 0) - Number(order.totals.refunded_total ?? 0);
};

const remainingToPay = (order: { totals?: { works_total?: string; parts_total?: string; paid_total?: string; refunded_total?: string } } | null): number => {
  return Math.max(orderTotal(order) - netPaidTotal(order), 0);
};

const refundDue = (order: { totals?: { works_total?: string; parts_total?: string; paid_total?: string; refunded_total?: string } } | null): number => {
  return Math.max(netPaidTotal(order) - orderTotal(order), 0);
};

export default function PaymentPage() {
  const { id } = useParams();
  const orderNumber = Number(id);
  const { order, loading, error, refresh } = useRepairOrder(id);

  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [employeeId, setEmployeeId] = useState('');
  const [amount, setAmount] = useState('0');
  const [refundAmount, setRefundAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('Карта');
  const [purpose, setPurpose] = useState('Окончательный расчёт');
  const [saving, setSaving] = useState(false);
  const [refunding, setRefunding] = useState(false);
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
    setRefundAmount(refundDue(order).toFixed(2));
    const lastPayment = order.payments[order.payments.length - 1];
    setPaymentMethod(lastPayment?.payment_method ?? 'карта');
    setPurpose(order.payments.length === 0 || order.status.name !== 'Готова к выдаче'
      ? 'предоплата'
      : 'окончательный расчёт');
  }, [order]);

  const remaining = remainingToPay(order);
  const refund = refundDue(order);
  const finalAllowed = order?.status.name === 'Готова к выдаче';
  const fullyPaid = Boolean(order) && remaining <= 0.005 && refund <= 0.005;
  const closed = order ? ['Выдана', 'Отменена'].includes(order.status.name) : false;

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const save = async () => {
    if (!order || saving || fullyPaid || closed) {
      return;
    }

    if (refund > 0.005) {
      setFormError('По заявке образовалась переплата. Сначала оформите возврат средств.');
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

    if (numericAmount > remaining + 0.001) {
      setFormError(`Сумма не может превышать остаток к оплате: ${remaining.toLocaleString('ru-RU')} ₽.`);
      return;
    }

    if (purpose === 'окончательный расчёт' && !finalAllowed) {
      setFormError('Окончательный расчёт доступен только для заявки в статусе «Готова к выдаче».');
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

  const refundPayment = async () => {
    if (!order || refunding || closed || refund <= 0.005) {
      return;
    }

    const numericAmount = Number(refundAmount);

    if (!employeeId) {
      setFormError('Выберите сотрудника, оформившего возврат.');
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Сумма возврата должна быть больше нуля.');
      return;
    }

    if (numericAmount > refund + 0.001) {
      setFormError(`Сумма возврата не может превышать переплату: ${refund.toLocaleString('ru-RU')} ₽.`);
      return;
    }

    setRefunding(true);
    setFormError(null);

    try {
      await repairOrdersApi.addRefund(order.id, {
        employee_id: Number(employeeId),
        amount: numericAmount,
        refund_method: paymentMethod,
      });
      setNotice('Возврат средств сохранён.');
      refresh();
    } catch (refundError) {
      setFormError(refundError instanceof Error ? refundError.message : 'Не удалось сохранить возврат.');
    } finally {
      setRefunding(false);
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
        refunding={refunding}
        refundAmount={refundAmount}
        refundDue={refund}
        formError={formError}
        finalAllowed={finalAllowed}
        maxAmount={remaining}
        fullyPaid={fullyPaid}
        closed={closed}
        onEmployeeChange={setEmployeeId}
        onAmountChange={setAmount}
        onRefundAmountChange={setRefundAmount}
        onPaymentMethodChange={setPaymentMethod}
        onPurposeChange={setPurpose}
        onSave={save}
        onRefund={refundPayment}
      />
      {message ? (
        <div className={`repair-toast${error ? ' repair-toast--error' : ''}`} role="status" aria-live="polite">
          {message}
        </div>
      ) : null}
    </>
  );
}
