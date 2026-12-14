import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { clientsApi } from '../api/clientsApi';
import { dictionariesApi } from '../api/dictionariesApi';
import { devicesApi } from '../api/devicesApi';
import { repairOrdersApi, type UpdateRepairOrderPayload } from '../api/repairOrdersApi';
import { FORM_VALIDATION_ENABLED } from '../config/formValidation';
import { applyApiError } from '../utils/dbError';
import type {
  ClientListItem,
  DeviceListItem,
  DictionaryItem,
  EmployeeItem,
} from '../api/types';
import NewRequestDesign, {
  type NewRequestErrors,
  type NewRequestValues,
} from '../design/NewRequestDesign';
import { formatDate } from '../utils/formatters';
import { useRepairOrder } from '../hooks/useRepairOrder';

const emptyValues: NewRequestValues = {
  clientId: '',
  deviceId: '',
  statusId: '',
  acceptedEmployeeId: '',
  assignedEmployeeId: '',
  primaryOrderId: '',
  submissionMethod: '',
  claimedDefect: '',
  intakeCondition: '',
  plannedReadyOn: '',
  diagnosticsResult: '',
  issuedAt: '',
};

const toDateTimeLocal = (value: string | null): string => {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (part: number) => String(part).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const receivedDate = (value: string | null | undefined): string => {
  if (!value) {
    return '';
  }

  return value.slice(0, 10);
};

export default function EditRequestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const numericId = Number(id);
  const { order, loading: orderLoading, error: orderError, refresh } = useRepairOrder(id);

  const [values, setValues] = useState<NewRequestValues>(emptyValues);
  const [errors, setErrors] = useState<NewRequestErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [clients, setClients] = useState<ClientListItem[]>([]);
  const [devices, setDevices] = useState<DeviceListItem[]>([]);
  const [statuses, setStatuses] = useState<DictionaryItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [dictionariesLoading, setDictionariesLoading] = useState(true);

  const locked = order ? ['Выдана', 'Отменена'].includes(order.status.name) : false;
  const totalForIssue = order
    ? Number(order.totals?.works_total ?? 0) + Number(order.totals?.parts_total ?? 0)
    : 0;
  const paidForIssue = order ? Number(order.totals?.paid_total ?? 0) - Number(order.totals?.refunded_total ?? 0) : 0;
  const warrantyFree = Boolean(order?.warranty_active) && totalForIssue <= 0.005 && paidForIssue <= 0.005;
  const canIssue = Boolean(order) && (
    (totalForIssue > 0 && paidForIssue + 0.001 >= totalForIssue && paidForIssue <= totalForIssue + 0.001)
    || warrantyFree
  );

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      clientsApi.getList({ per_page: 100 }),
      devicesApi.getList({ per_page: 100 }),
      dictionariesApi.getStatuses(),
      dictionariesApi.getEmployees(),
    ])
      .then(([clientPage, devicePage, statusList, employeeList]) => {
        if (cancelled) {
          return;
        }

        setClients(clientPage.data);
        setDevices(devicePage.data);
        setStatuses(statusList);
        setEmployees(employeeList);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setSubmitError(loadError instanceof Error ? loadError.message : 'Не удалось загрузить справочники');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDictionariesLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!order) {
      return;
    }

    setValues({
      clientId: String(order.client.id),
      deviceId: String(order.device.id),
      statusId: String(order.status.id),
      acceptedEmployeeId: String(order.accepted_employee.id),
      assignedEmployeeId: order.assigned_employee ? String(order.assigned_employee.id) : '',
      primaryOrderId: order.primary_order_id ? String(order.primary_order_id) : '',
      submissionMethod: order.submission_method,
      claimedDefect: order.claimed_defect,
      intakeCondition: order.intake_condition ?? '',
      plannedReadyOn: order.planned_ready_on ? receivedDate(order.planned_ready_on) : '',
      diagnosticsResult: order.diagnostics_result ?? '',
      issuedAt: toDateTimeLocal(order.issued_at),
    });
  }, [order]);

  useEffect(() => {
    if (!orderLoading && orderError && !order) {
      const timer = window.setTimeout(() => {
        navigate('/', {
          replace: true,
          state: { notice: 'Заявка не найдена. Список обновлён.' },
        });
      }, 1200);

      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [navigate, order, orderError, orderLoading]);

  const updateValues = (patch: Partial<NewRequestValues>) => {
    setValues((previous) => ({ ...previous, ...patch }));
    setErrors((previous) => {
      const next = { ...previous };
      Object.keys(patch).forEach((key) => delete next[key as keyof NewRequestValues]);
      return next;
    });
    setSubmitError(null);
  };

  const validate = (): NewRequestErrors => {
    const next: NewRequestErrors = {};

    if (!values.clientId) next.clientId = 'Выберите клиента.';
    if (!values.deviceId) next.deviceId = 'Выберите устройство.';
    if (!values.statusId) next.statusId = 'Выберите статус заявки.';
    const inProgressStatus = statuses.find((status) => status.name === 'В ремонте');
    if (inProgressStatus && values.statusId === String(inProgressStatus.id) && !values.assignedEmployeeId) {
      next.assignedEmployeeId = 'Для статуса «В ремонте» выберите исполнителя.';
    }
    const issuedStatus = statuses.find((status) => status.name === 'Выдана');
    if (issuedStatus && values.statusId === String(issuedStatus.id) && !canIssue) {
      next.statusId = 'Статус «Выдана» доступен только после полной оплаты заявки.';
    }
    if (!values.acceptedEmployeeId) next.acceptedEmployeeId = 'Выберите принявшего сотрудника.';
    if (!values.submissionMethod) next.submissionMethod = 'Выберите способ подачи заявки.';

    const defect = values.claimedDefect.trim();
    if (!defect) {
      next.claimedDefect = 'Заполните описание неисправности.';
    } else if (defect.length < 30) {
      next.claimedDefect = 'Описание неисправности должно содержать не менее 30 символов.';
    }

    if (values.plannedReadyOn && order && values.plannedReadyOn < receivedDate(order.received_at)) {
      next.plannedReadyOn = 'Плановая дата выдачи не может быть раньше даты приёмки.';
    }

    if (values.issuedAt && order && new Date(values.issuedAt) <= new Date(order.received_at)) {
      next.issuedAt = 'Дата выдачи должна быть позже даты приёмки.';
    }

    return next;
  };

  const submit = async () => {
    if (!order || submitting || locked) {
      return;
    }

    const nextErrors = FORM_VALIDATION_ENABLED ? validate() : {};
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const payload: UpdateRepairOrderPayload = {
      client_id: Number(values.clientId),
      device_id: Number(values.deviceId),
      request_status_id: Number(values.statusId),
      accepted_employee_id: Number(values.acceptedEmployeeId),
      assigned_employee_id: values.assignedEmployeeId ? Number(values.assignedEmployeeId) : null,
      primary_order_id: values.primaryOrderId ? Number(values.primaryOrderId) : null,
      submission_method: values.submissionMethod,
      claimed_defect: values.claimedDefect.trim(),
      intake_condition: values.intakeCondition.trim() || null,
      planned_ready_on: values.plannedReadyOn || null,
      diagnostics_result: values.diagnosticsResult.trim() || null,
      issued_at: values.issuedAt || null,
    };

    setSubmitting(true);
    setSubmitError(null);

    try {
      await repairOrdersApi.update(numericId, payload);
      navigate('/', {
        replace: true,
        state: {
          highlightedId: numericId,
          notice: 'Изменения сохранены. Список обновлён.',
        },
      });
    } catch (requestError: unknown) {
      if (requestError instanceof ApiError && requestError.status === 404) {
        setSubmitError('Запись уже удалена. Обновляю список…');
        window.setTimeout(() => {
          navigate('/', {
            replace: true,
            state: { notice: 'Запись уже удалена. Список обновлён.' },
          });
        }, 1200);
      } else {
        applyApiError(
          requestError,
          (field, message) => setErrors((previous) => ({ ...previous, [field as keyof NewRequestErrors]: message })),
          setSubmitError,
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if ((orderLoading && !order) || dictionariesLoading) {
    return (
      <div id="main">
        <div className="new-request-page">
          <div className="new-request-loading" role="status">Загрузка заявки…</div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div id="main">
        <div className="new-request-page">
          <div className="new-request-loading" role="alert">
            {orderError ?? 'Заявка не найдена'}
            <br />
            <button type="button" className="new-request-link" onClick={() => navigate('/')}>
              Вернуться к списку
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <NewRequestDesign
      mode="edit"
      orderNumber={order.number}
      order={order}
      locked={locked}
      canIssue={canIssue}
      showCreateLinks={false}
      values={values}
      errors={errors}
      submitError={submitError}
      submitting={submitting}
      receivedAt={formatDate(order.received_at)}
      clients={clients}
      devices={devices}
      statuses={statuses}
      employees={employees}
      onChange={updateValues}
      onSubmit={submit}
      onCancel={() => navigate('/')}
      onOrderChanged={refresh}
      onOpenStatistics={() => navigate('/statistics')}
      onOpenClientModal={() => undefined}
      onOpenDeviceModal={() => undefined}
    />
  );
}
