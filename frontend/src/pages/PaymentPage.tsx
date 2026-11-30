import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PaymentDesign from '../design/PaymentDesign';
import { useRepairOrder } from '../hooks/useRepairOrder';

export default function PaymentPage() {
  const { id } = useParams();
  const orderNumber = Number(id);
  const { order, loading, error } = useRepairOrder(id);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const message = error ?? notice;

  return (
    <>
      <PaymentDesign
        orderNumber={Number.isFinite(orderNumber) && orderNumber > 0 ? orderNumber : undefined}
        order={order}
        loading={loading}
        error={error}
        onSave={() => setNotice('Оплата недоступна: API работает только на чтение')}
      />
      {message ? (
        <div className={`repair-toast${error ? ' repair-toast--error' : ''}`} role="status" aria-live="polite">
          {message}
        </div>
      ) : null}
    </>
  );
}
