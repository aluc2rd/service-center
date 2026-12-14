import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FORM_VALIDATION_ENABLED } from '../config/formValidation';
import { applyApiError } from '../utils/dbError';
import { clientsApi, type CreateClientPayload } from '../api/clientsApi';
import { dictionariesApi } from '../api/dictionariesApi';
import { devicesApi } from '../api/devicesApi';
import { repairOrdersApi, type CreateRepairOrderPayload } from '../api/repairOrdersApi';
import type {
  ClientListItem,
  DeviceListItem,
  DeviceModelItem,
  DictionaryItem,
  EmployeeItem,
} from '../api/types';
import NewRequestDesign, {
  type NewRequestErrors,
  type NewRequestValues,
} from '../design/NewRequestDesign';

const initialValues: NewRequestValues = {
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

interface ClientDraft {
  email: string;
  last_name: string;
  first_name: string;
  middle_name: string;
  phone: string;
  city: string;
}

interface DeviceDraft {
  typeId: string;
  modelId: string;
  serialNumber: string;
  producedYear: string;
  note: string;
}

type DraftErrors = Record<string, string>;

const emptyClientDraft: ClientDraft = {
  email: '',
  last_name: '',
  first_name: '',
  middle_name: '',
  phone: '',
  city: '',
};

const emptyDeviceDraft: DeviceDraft = {
  typeId: '',
  modelId: '',
  serialNumber: '',
  producedYear: '',
  note: '',
};

const formatNow = () => {
  const now = new Date();
  return `${now.toLocaleDateString('ru-RU')} ${now.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};

const today = () => new Date().toISOString().slice(0, 10);

/** Приводит ввод маски +7 (___) ___-__-__ к формату CHECK +7XXXXXXXXXX. */
const normalizePhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');

  if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))) {
    return `+7${digits.slice(1)}`;
  }

  if (digits.length === 10) {
    return `+7${digits}`;
  }

  return raw.trim();
};

const required = (label: string) => (
  <>
    {label}
    <span className="new-request-required" aria-hidden="true"> *</span>
  </>
);

const errorText = (errors: DraftErrors, key: string) =>
  errors[key] ? <span className="new-request-error">{errors[key]}</span> : null;

export default function NewRequestPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState<NewRequestValues>(initialValues);
  const [errors, setErrors] = useState<NewRequestErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receivedAt] = useState(formatNow);

  const [clients, setClients] = useState<ClientListItem[]>([]);
  const [devices, setDevices] = useState<DeviceListItem[]>([]);
  const [statuses, setStatuses] = useState<DictionaryItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [deviceTypes, setDeviceTypes] = useState<DictionaryItem[]>([]);

  const [clientOpen, setClientOpen] = useState(false);
  const [clientDraft, setClientDraft] = useState<ClientDraft>(emptyClientDraft);
  const [clientErrors, setClientErrors] = useState<DraftErrors>({});
  const [clientError, setClientError] = useState<string | null>(null);
  const [clientSaving, setClientSaving] = useState(false);

  const [deviceOpen, setDeviceOpen] = useState(false);
  const [deviceDraft, setDeviceDraft] = useState<DeviceDraft>(emptyDeviceDraft);
  const [deviceErrors, setDeviceErrors] = useState<DraftErrors>({});
  const [deviceError, setDeviceError] = useState<string | null>(null);
  const [deviceSaving, setDeviceSaving] = useState(false);
  const [deviceModels, setDeviceModels] = useState<DeviceModelItem[]>([]);
  const [modelOpen, setModelOpen] = useState(false);
  const [modelQuery, setModelQuery] = useState('');

  const selectedModel = useMemo(
    () => deviceModels.find((model) => String(model.id) === deviceDraft.modelId),
    [deviceModels, deviceDraft.modelId],
  );

  const filteredModels = useMemo(() => {
    const query = modelQuery.trim().toLowerCase();

    if (!query) {
      return deviceModels;
    }

    return deviceModels.filter((model) =>
      `${model.name} ${model.manufacturer ?? ''} ${model.released_year ?? ''}`.toLowerCase().includes(query),
    );
  }, [deviceModels, modelQuery]);

  const matchedClient = clients.find(
    (client) => client.email.toLowerCase() === clientDraft.email.trim().toLowerCase(),
  );

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      clientsApi.getList({ per_page: 100 }),
      devicesApi.getList({ per_page: 100, available_only: true }),
      dictionariesApi.getStatuses(),
      dictionariesApi.getEmployees(),
      dictionariesApi.getDeviceTypes(),
    ])
      .then(([clientPage, devicePage, statusList, employeeList, typeList]) => {
        if (cancelled) {
          return;
        }

        setClients(clientPage.data);
        setDevices(devicePage.data);
        setStatuses(statusList);
        setEmployees(employeeList);
        setDeviceTypes(typeList);

        const accepted = statusList.find((status) => status.name === 'Принята');
        setValues((previous) => ({
          ...previous,
          statusId: accepted ? String(accepted.id) : previous.statusId,
          acceptedEmployeeId: employeeList[0] ? String(employeeList[0].id) : previous.acceptedEmployeeId,
        }));
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setSubmitError(loadError instanceof Error ? loadError.message : 'Не удалось загрузить справочники');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!deviceOpen || !deviceDraft.typeId) {
      setDeviceModels([]);
      return;
    }

    let cancelled = false;
    devicesApi
      .getModels(Number(deviceDraft.typeId))
      .then((models) => {
        if (!cancelled) {
          setDeviceModels(models);
          setDeviceDraft((previous) => ({
            ...previous,
            modelId: models.some((model) => String(model.id) === previous.modelId) ? previous.modelId : '',
          }));
        }
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setDeviceError(loadError instanceof Error ? loadError.message : 'Не удалось загрузить модели');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [deviceOpen, deviceDraft.typeId]);

  const updateValues = (patch: Partial<NewRequestValues>) => {
    setValues((previous) => ({ ...previous, ...patch }));
    setErrors((previous) => {
      const next = { ...previous };
      Object.keys(patch).forEach((key) => delete next[key as keyof NewRequestValues]);
      return next;
    });
    setSubmitError(null);
  };

  const validateOrder = (): NewRequestErrors => {
    const next: NewRequestErrors = {};

    if (!values.clientId) next.clientId = 'Выберите клиента.';
    if (!values.deviceId) next.deviceId = 'Выберите устройство.';
    if (!values.statusId) next.statusId = 'Выберите статус заявки.';
    const inProgressStatus = statuses.find((status) => status.name === 'В ремонте');
    if (inProgressStatus && values.statusId === String(inProgressStatus.id) && !values.assignedEmployeeId) {
      next.assignedEmployeeId = 'Для статуса «В ремонте» выберите исполнителя.';
    }
    if (!values.acceptedEmployeeId) next.acceptedEmployeeId = 'Выберите принявшего сотрудника.';
    if (!values.submissionMethod) next.submissionMethod = 'Выберите способ подачи заявки.';

    const defect = values.claimedDefect.trim();
    if (!defect) {
      next.claimedDefect = 'Заполните описание неисправности.';
    } else if (defect.length < 30) {
      next.claimedDefect = 'Описание неисправности должно содержать не менее 30 символов.';
    }

    if (values.plannedReadyOn && values.plannedReadyOn < today()) {
      next.plannedReadyOn = 'Плановая дата выдачи не может быть раньше даты приёмки.';
    }

    return next;
  };

  const submit = async () => {
    const nextErrors = FORM_VALIDATION_ENABLED ? validateOrder() : {};
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || submitting) {
      return;
    }

    const payload: CreateRepairOrderPayload = {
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
    };

    setSubmitting(true);
    setSubmitError(null);

    try {
      const created = await repairOrdersApi.create(payload);
      navigate('/', { replace: true, state: { createdId: created.id } });
    } catch (requestError: unknown) {
      applyApiError(
        requestError,
        (field, message) => setErrors((previous) => ({ ...previous, [field as keyof NewRequestErrors]: message })),
        setSubmitError,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openClientModal = () => {
    setClientDraft(emptyClientDraft);
    setClientErrors({});
    setClientError(null);
    setClientOpen(true);
  };

  const validateClient = (): DraftErrors => {
    const next: DraftErrors = {};
    const email = clientDraft.email.trim();
    const phone = normalizePhone(clientDraft.phone);

    if (!email) next.email = 'Заполните email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Введите корректный email.';

    if (!clientDraft.last_name.trim()) next.last_name = 'Заполните фамилию.';
    if (!clientDraft.first_name.trim()) next.first_name = 'Заполните имя.';
    if (!phone) next.phone = 'Заполните телефон.';
    else if (!/^\+7[0-9]{10}$/.test(phone)) next.phone = 'Телефон должен быть в формате +7 и 10 цифр.';
    if (!clientDraft.city.trim()) next.city = 'Заполните город.';

    return next;
  };

  const saveClient = async () => {
    const nextErrors = FORM_VALIDATION_ENABLED ? validateClient() : {};
    setClientErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || clientSaving) {
      return;
    }

    const payload: CreateClientPayload = {
      email: clientDraft.email.trim(),
      last_name: clientDraft.last_name.trim(),
      first_name: clientDraft.first_name.trim(),
      middle_name: clientDraft.middle_name.trim() || null,
      phone: normalizePhone(clientDraft.phone),
      city: clientDraft.city.trim(),
    };

    setClientSaving(true);
    setClientError(null);

    try {
      const created = await clientsApi.create(payload);
      setClients((previous) => [...previous, created]);
      updateValues({ clientId: String(created.id) });
      setClientOpen(false);
    } catch (requestError: unknown) {
      applyApiError(
        requestError,
        (field, message) => setClientErrors((previous) => ({ ...previous, [field]: message })),
        setClientError,
      );
    } finally {
      setClientSaving(false);
    }
  };

  const openDeviceModal = () => {
    setDeviceDraft(emptyDeviceDraft);
    setDeviceErrors({});
    setDeviceError(null);
    setDeviceModels([]);
    setModelOpen(false);
    setModelQuery('');
    setDeviceOpen(true);
  };

  const validateDevice = (): DraftErrors => {
    const next: DraftErrors = {};

    if (!deviceDraft.typeId) next.typeId = 'Выберите тип устройства.';
    if (!deviceDraft.modelId) next.modelId = 'Выберите модель.';

    if (deviceDraft.producedYear) {
      const year = Number(deviceDraft.producedYear);
      if (!Number.isInteger(year) || year < 1990) {
        next.producedYear = 'Год выпуска не может быть раньше 1990.';
      }
    }

    return next;
  };

  const saveDevice = async () => {
    const nextErrors = FORM_VALIDATION_ENABLED ? validateDevice() : {};
    setDeviceErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || deviceSaving) {
      return;
    }

    setDeviceSaving(true);
    setDeviceError(null);

    try {
      const created = await devicesApi.create({
        serial_number: deviceDraft.serialNumber.trim() || null,
        device_model_id: Number(deviceDraft.modelId),
        produced_year: deviceDraft.producedYear ? Number(deviceDraft.producedYear) : null,
        note: deviceDraft.note.trim() || null,
      });

      const refreshed = await devicesApi.getList({ per_page: 100 });
      setDevices(refreshed.data);
      updateValues({ deviceId: String(created.id) });
      setDeviceOpen(false);
    } catch (requestError: unknown) {
      applyApiError(
        requestError,
        (field, message) => setDeviceErrors((previous) => ({ ...previous, [field]: message })),
        setDeviceError,
      );
    } finally {
      setDeviceSaving(false);
    }
  };

  return (
    <>
      <NewRequestDesign
        mode="create"
        values={values}
        errors={errors}
        submitError={submitError}
        submitting={submitting}
        receivedAt={receivedAt}
        clients={clients}
        devices={devices}
        statuses={statuses}
        employees={employees}
        onChange={updateValues}
        onSubmit={submit}
        onCancel={() => navigate('/')}
        onOpenStatistics={() => navigate('/statistics')}
        onOpenClientModal={openClientModal}
        onOpenDeviceModal={openDeviceModal}
      />

      {clientOpen ? (
        <div className="new-request-modal" role="dialog" aria-modal="true" aria-labelledby="client-modal-title">
          <div className="new-request-modal-card">
            <button
              type="button"
              className="new-request-modal-close"
              onClick={() => setClientOpen(false)}
              aria-label="Закрыть"
              disabled={clientSaving}
            >
              ×
            </button>
            <h2 id="client-modal-title">Зарегистрировать нового клиента</h2>
            {Object.values(clientErrors).find(Boolean) || clientError ? (
              <div className="new-request-banner" role="alert">
                {Object.values(clientErrors).find(Boolean) ?? clientError}
              </div>
            ) : null}

            <div className="new-request-modal-grid">
              <label className={`new-request-field new-request-field--wide${clientErrors.email ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">{required('Электронная почта')}</span>
                <input
                  className="new-request-control"
                  value={clientDraft.email}
                  onChange={(event) => setClientDraft((p) => ({ ...p, email: event.target.value }))}
                  placeholder="a.petrov@mail.ru"
                />
                {errorText(clientErrors, 'email')}
                {clientErrors.email && matchedClient ? (
                  <button
                    type="button"
                    className="new-request-error-link"
                    onClick={() => {
                      updateValues({ clientId: String(matchedClient.id) });
                      setClientOpen(false);
                    }}
                  >
                    Перейти к найденной записи
                  </button>
                ) : null}
              </label>

              <label className={`new-request-field${clientErrors.last_name ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">{required('Фамилия')}</span>
                <input
                  className="new-request-control"
                  value={clientDraft.last_name}
                  onChange={(event) => setClientDraft((p) => ({ ...p, last_name: event.target.value }))}
                  placeholder="Петров"
                />
                {errorText(clientErrors, 'last_name')}
              </label>

              <label className={`new-request-field${clientErrors.first_name ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">{required('Имя')}</span>
                <input
                  className="new-request-control"
                  value={clientDraft.first_name}
                  onChange={(event) => setClientDraft((p) => ({ ...p, first_name: event.target.value }))}
                  placeholder="Петр"
                />
                {errorText(clientErrors, 'first_name')}
              </label>

              <label className="new-request-field">
                <span className="new-request-label">Отчество</span>
                <input
                  className="new-request-control"
                  value={clientDraft.middle_name}
                  onChange={(event) => setClientDraft((p) => ({ ...p, middle_name: event.target.value }))}
                  placeholder="Петрович"
                />
              </label>

              <label className={`new-request-field${clientErrors.phone ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">{required('Телефон')}</span>
                <input
                  className="new-request-control"
                  value={clientDraft.phone}
                  onChange={(event) => setClientDraft((p) => ({ ...p, phone: event.target.value }))}
                  placeholder="+7 (___) ___-__-__"
                />
                <span className="new-request-hint">Формат: +7 и 10 цифр</span>
                {errorText(clientErrors, 'phone')}
              </label>

              <label className={`new-request-field${clientErrors.city ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">{required('Город')}</span>
                <input
                  className="new-request-control"
                  value={clientDraft.city}
                  onChange={(event) => setClientDraft((p) => ({ ...p, city: event.target.value }))}
                />
                {errorText(clientErrors, 'city')}
              </label>

              <label className="new-request-field new-request-field--wide">
                <span className="new-request-label">Дата регистрации</span>
                <input className="new-request-control" value="Подставляется автоматически при сохранении" readOnly aria-readonly="true" />
              </label>
            </div>

            <div className="new-request-modal-actions">
              <button type="button" className="new-request-secondary" onClick={() => setClientOpen(false)} disabled={clientSaving}>
                Отмена
              </button>
              <button type="button" className="new-request-primary" onClick={saveClient} disabled={clientSaving}>
                {clientSaving ? 'Сохранение…' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {deviceOpen ? (
        <div className="new-request-modal" role="dialog" aria-modal="true" aria-labelledby="device-modal-title">
          <div className="new-request-modal-card">
            <button
              type="button"
              className="new-request-modal-close"
              onClick={() => setDeviceOpen(false)}
              aria-label="Закрыть"
              disabled={deviceSaving}
            >
              ×
            </button>
            <h2 id="device-modal-title">Добавить устройство</h2>
            {Object.values(deviceErrors).find(Boolean) || deviceError ? (
              <div className="new-request-banner" role="alert">
                {Object.values(deviceErrors).find(Boolean) ?? deviceError}
              </div>
            ) : null}

            <div className="new-request-modal-grid">
              <label className="new-request-field">
                <span className="new-request-label">Серийный номер</span>
                <input
                  className="new-request-control"
                  value={deviceDraft.serialNumber}
                  onChange={(event) => setDeviceDraft((p) => ({ ...p, serialNumber: event.target.value }))}
                  placeholder="оставьте пустым, если номер не читается"
                />
                <span className="new-request-hint">Если номер не читается, можно оставить пустым — таких устройств может быть несколько</span>
              </label>

              <label className={`new-request-field${deviceErrors.typeId ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">{required('Тип устройства')}</span>
                <select
                  className="new-request-control"
                  value={deviceDraft.typeId}
                  onChange={(event) => {
                    setDeviceDraft((p) => ({ ...p, typeId: event.target.value, modelId: '' }));
                    setDeviceErrors((p) => ({ ...p, typeId: '', modelId: '' }));
                    setModelOpen(false);
                    setModelQuery('');
                  }}
                >
                  <option value="">Выберите тип</option>
                  {deviceTypes.map((type) => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
                {errorText(deviceErrors, 'typeId')}
              </label>

              <div className={`new-request-field${deviceErrors.modelId ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">{required('Модель')}</span>
                <div className="new-request-combobox">
                  {modelOpen ? (
                    <input
                      className="new-request-control new-request-combobox-input"
                      value={modelQuery}
                      onChange={(event) => setModelQuery(event.target.value)}
                      onBlur={() => window.setTimeout(() => setModelOpen(false), 150)}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                          setModelOpen(false);
                        }
                      }}
                      placeholder="Начните вводить модель или производителя"
                      autoFocus
                    />
                  ) : (
                    <button
                      type="button"
                      className="new-request-control new-request-combobox-display"
                      onClick={() => {
                        if (deviceDraft.typeId) {
                          setModelQuery('');
                          setModelOpen(true);
                        }
                      }}
                      disabled={!deviceDraft.typeId}
                    >
                      {selectedModel
                        ? `${selectedModel.name} (${selectedModel.manufacturer ?? '—'}${selectedModel.released_year ? `, ${selectedModel.released_year}` : ''})`
                        : deviceDraft.typeId ? 'Выберите модель' : 'Сначала выберите тип'}
                    </button>
                  )}
                  <span className="new-request-combobox-chevron" aria-hidden="true" />

                  {modelOpen ? (
                    <div className="new-request-combobox-menu" role="listbox">
                      {filteredModels.length === 0 ? (
                        <p className="new-request-combobox-empty">Модели не найдены</p>
                      ) : (
                        filteredModels.map((model) => (
                          <button
                            key={model.id}
                            type="button"
                            role="option"
                            aria-selected={String(model.id) === deviceDraft.modelId}
                            className={`new-request-combobox-option${String(model.id) === deviceDraft.modelId ? ' new-request-combobox-option--selected' : ''}`}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => {
                              setDeviceDraft((p) => ({ ...p, modelId: String(model.id) }));
                              setDeviceErrors((p) => ({ ...p, modelId: '' }));
                              setModelQuery('');
                              setModelOpen(false);
                            }}
                          >
                            <span>{model.name}</span>
                            <span className="new-request-combobox-meta">
                              {model.manufacturer ?? '—'}{model.released_year ? `, ${model.released_year}` : ''}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  ) : null}
                </div>
                {errorText(deviceErrors, 'modelId')}
              </div>

              <label className={`new-request-field${deviceErrors.producedYear ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">Год выпуска</span>
                <input
                  type="number"
                  min="1990"
                  className="new-request-control"
                  value={deviceDraft.producedYear}
                  onChange={(event) => setDeviceDraft((p) => ({ ...p, producedYear: event.target.value }))}
                  placeholder="не ранее 1990"
                />
                <span className="new-request-hint">Не ранее 1990</span>
                {errorText(deviceErrors, 'producedYear')}
              </label>

              <label className="new-request-field new-request-field--wide">
                <span className="new-request-label">Примечание</span>
                <textarea
                  className="new-request-control new-request-textarea"
                  value={deviceDraft.note}
                  onChange={(event) => setDeviceDraft((p) => ({ ...p, note: event.target.value }))}
                  rows={2}
                />
              </label>

              {selectedModel ? (
                <p className="new-request-hint new-request-field--wide">
                  Выбрано: {selectedModel.type} → {selectedModel.name}
                </p>
              ) : null}
            </div>

            <div className="new-request-modal-actions">
              <button type="button" className="new-request-secondary" onClick={() => setDeviceOpen(false)} disabled={deviceSaving}>
                Отмена
              </button>
              <button type="button" className="new-request-primary" onClick={saveDevice} disabled={deviceSaving}>
                {deviceSaving ? 'Сохранение…' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
