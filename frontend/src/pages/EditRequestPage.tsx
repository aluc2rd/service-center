import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import EditRequestDesign from '../design/EditRequestDesign';
import { useRepairOrder } from '../hooks/useRepairOrder';

export default function EditRequestPage() {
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
      <EditRequestDesign
        orderNumber={Number.isFinite(orderNumber) && orderNumber > 0 ? orderNumber : undefined}
        order={order}
        loading={loading}
        error={error}
        onSave={() => setNotice('Сохранение недоступно: API работает только на чтение')}
      />
      {message ? (
        <div className={`repair-toast${error ? ' repair-toast--error' : ''}`} role="status" aria-live="polite">
          {message}
        </div>
      ) : null}
    </>
  );
}
