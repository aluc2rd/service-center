import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { repairOrdersApi } from '../api/repairOrdersApi';
import type {
  ClientListItem,
  DeviceListItem,
  DictionaryItem,
  EmployeeItem,
  RepairOrderDetail,
} from '../api/types';
import { formatDateOnly } from '../utils/formatters';
import SearchableSelect from '../components/SearchableSelect';
import OrderDetailsSection from '../components/OrderDetailsSection';
import './styles/appHeader.css';
import './styles/newRequest.css';

export interface NewRequestValues {
  clientId: string;
  deviceId: string;
  statusId: string;
  acceptedEmployeeId: string;
  assignedEmployeeId: string;
  primaryOrderId: string;
  submissionMethod: string;
  claimedDefect: string;
  intakeCondition: string;
  plannedReadyOn: string;
  diagnosticsResult: string;
  issuedAt: string;
}

export type NewRequestErrors = Partial<Record<keyof NewRequestValues, string>>;

interface Props {
  mode?: 'create' | 'edit';
  orderNumber?: number;
  order?: RepairOrderDetail;
  locked?: boolean;
  canIssue?: boolean;
  showCreateLinks?: boolean;
  values: NewRequestValues;
  errors: NewRequestErrors;
  submitError: string | null;
  submitting: boolean;
  receivedAt: string;
  clients: ClientListItem[];
  devices: DeviceListItem[];
  statuses: DictionaryItem[];
  employees: EmployeeItem[];
  onChange: (patch: Partial<NewRequestValues>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  onOrderChanged?: () => void;
  onOpenStatistics: () => void;
  onOpenClientModal: () => void;
  onOpenDeviceModal: () => void;
}

const required = (label: string) => (
  <>
    {label}
    <span className="new-request-required" aria-hidden="true"> *</span>
  </>
);

const errorFor = (errors: NewRequestErrors, key: keyof NewRequestValues) =>
  errors[key] ? <span className="new-request-error">{errors[key]}</span> : null;

export default function NewRequestDesign({
  mode = 'create',
  orderNumber,
  order,
  locked = false,
  canIssue = false,
  showCreateLinks = true,
  values,
  errors,
  submitError,
  submitting,
  receivedAt,
  clients,
  devices,
  statuses,
  employees,
  onChange,
  onSubmit,
  onCancel,
  onOrderChanged,
  onOpenStatistics,
  onOpenClientModal,
  onOpenDeviceModal,
}: Props) {
  const selectedClient = clients.find((client) => String(client.id) === values.clientId);
  const selectedDevice = devices.find((device) => String(device.id) === values.deviceId);

  const [warrantyCoverage, setWarrantyCoverage] = useState<RepairOrderDetail | null>(null);

  useEffect(() => {
    if (!values.primaryOrderId) {
      setWarrantyCoverage(null);
      return undefined;
    }

    let cancelled = false;
    repairOrdersApi.getWarrantyCoverage(Number(values.primaryOrderId))
      .then((detail) => {
        if (!cancelled) {
          setWarrantyCoverage(detail);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWarrantyCoverage(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [values.primaryOrderId]);

  const activeWarrantyWorks = warrantyCoverage?.works.filter(
    (work) => !work.warranty_voided && work.warranty_until !== null && work.warranty_until >= new Date().toISOString().slice(0, 10),
  ) ?? [];
  const activeWarrantyParts = warrantyCoverage?.parts.filter(
    (part) => !part.warranty_voided && part.warranty_until !== null && part.warranty_until >= new Date().toISOString().slice(0, 10),
  ) ?? [];

  const inProgressStatus = statuses.find((status) => status.name === 'В ремонте');
  const assignedRequired = inProgressStatus !== undefined && String(inProgressStatus.id) === values.statusId;

  const clientOptions = useMemo(
    () => clients.map((client) => ({
      value: String(client.id),
      label: client.full_name,
      meta: client.phone,
      searchText: `${client.full_name} ${client.phone} ${client.email} ${client.city ?? ''}`,
    })),
    [clients],
  );

  const deviceOptions = useMemo(
    () => devices.map((device) => ({
      value: String(device.id),
      label: `${device.model.name} — ${device.serial_number ?? 'без серийного номера'}`,
      meta: [device.type.name, device.produced_year ? `${device.produced_year} г.` : null]
        .filter(Boolean)
        .join(', '),
      searchText: [
        device.model.name,
        device.model.manufacturer,
        device.serial_number ?? '',
        device.type.name,
        device.produced_year ?? '',
      ].join(' '),
    })),
    [devices],
  );

  const employeeOptions = useMemo(
    () => employees.map((employee) => ({
      value: String(employee.id),
      label: employee.full_name,
      meta: employee.specialization,
      searchText: `${employee.full_name} ${employee.specialization}`,
    })),
    [employees],
  );

  const assignedEmployeeOptions = useMemo(
    () => [
      { value: '', label: '— не назначен —', searchText: 'не назначен' },
      ...employeeOptions,
    ],
    [employeeOptions],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div id="main">
      <div className="new-request-page">
        <header className="app-header">
          <div className="app-header__brand">
            <div className="app-header__logo">
              <img src="/images/wrench-white.svg" width="19" height="19" alt="" aria-hidden="true" />
            </div>
            <span className="app-header__brand-name">СервисЦентр</span>
          </div>

          <nav className="app-header__nav" aria-label="Основная навигация">
            <button type="button" className="app-header__nav-link app-header__nav-link--active" aria-current="page">
              Заявки
            </button>
            <button type="button" className="app-header__nav-link" onClick={onOpenStatistics}>
              Статистика
            </button>
          </nav>

          <div className="app-header__user" aria-label="Пользователь">
            <img className="app-header__bell" src="/images/bell-darkgray.svg" width="19" height="19" alt="" aria-hidden="true" />
            <span className="app-header__avatar" aria-hidden="true">ИС</span>
            <span className="app-header__user-name">Соколова И.</span>
            <img className="app-header__chevron" src="/images/chevron-down-gray.svg" width="16" height="16" alt="" aria-hidden="true" />
          </div>
        </header>

        <main className="new-request-main">
          <button type="button" className="new-request-back" onClick={onCancel}>
            <span aria-hidden="true">←</span> Назад к списку
          </button>

          <div className="new-request-heading">
            <h1>{mode === 'edit' ? `Заявка № ${orderNumber ?? '—'} — редактирование` : 'Новая заявка на ремонт'}</h1>
            <p>
              {mode === 'edit'
                ? 'Данные загружены отдельным запросом «одна запись по ключу»'
                : 'Номер заявки присваивается автоматически после сохранения'}
            </p>
          </div>

          <form className="new-request-card" onSubmit={handleSubmit} noValidate>
            {locked ? (
              <div className="new-request-banner" role="status">
                Заявка в статусе «{order?.status.name ?? 'закрыта'}»: изменения запрещены.
              </div>
            ) : null}
            <fieldset className="new-request-fieldset" disabled={locked}>
            {submitError ? <div className="new-request-banner" role="alert">{submitError}</div> : null}

            <section className="new-request-section">
              <h2>{mode === 'edit' ? 'Сведения о заявке' : 'Клиент и устройство'}</h2>

              <div className="new-request-grid">
                <label className={`new-request-field${errors.clientId ? ' new-request-field--error' : ''}`}>
                  <span className="new-request-label">{required('Клиент')}</span>
                  {mode === 'edit' ? (
                    <div className="new-request-control new-request-readonly">
                      {selectedClient?.full_name ?? '—'}
                    </div>
                  ) : (
                    <SearchableSelect
                      options={clientOptions}
                      value={values.clientId}
                      onChange={(clientId) => onChange({ clientId })}
                      placeholder="Выберите клиента"
                      searchPlaceholder="Начните вводить ФИО, телефон или email"
                      ariaLabel="Клиент"
                    />
                  )}
                  {errorFor(errors, 'clientId')}
                </label>

                <div className={`new-request-field${errors.deviceId ? ' new-request-field--error' : ''}`}>
                  <span className="new-request-label">{required('Устройство')}</span>
                  {mode === 'edit' ? (
                    <div className="new-request-control new-request-readonly">
                      {selectedDevice
                        ? `${selectedDevice.model.name} — ${selectedDevice.serial_number ?? 'без серийного номера'}`
                        : '—'}
                    </div>
                  ) : (
                    <SearchableSelect
                      options={deviceOptions}
                      value={values.deviceId}
                      onChange={(deviceId) => onChange({ deviceId })}
                      placeholder="Выберите устройство"
                      searchPlaceholder="Начните вводить модель, серийный номер или тип"
                      ariaLabel="Устройство"
                    />
                  )}
                  {errorFor(errors, 'deviceId')}
                  {mode === 'create' && devices.length === 0 ? (
                    <span className="new-request-hint">
                      Нет свободных устройств: по всем уже есть активная заявка. Добавьте новое устройство.
                    </span>
                  ) : null}
                  {showCreateLinks ? (
                    <button type="button" className="new-request-link" onClick={onOpenDeviceModal}>
                      + Добавить устройство
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="new-request-client-line">
                {showCreateLinks ? (
                  <button type="button" className="new-request-link" onClick={onOpenClientModal}>
                    + Зарегистрировать нового клиента
                  </button>
                ) : null}
                {selectedClient ? (
                  <span className="new-request-hint">
                    {selectedClient.phone}, {selectedClient.city}
                  </span>
                ) : null}
              </div>
            </section>

            <section className="new-request-section">
              {mode === 'create' ? <h2>Приёмка</h2> : null}

              <div className="new-request-grid">
                <label className="new-request-field">
                  <span className="new-request-label">Дата и время приёмки</span>
                  <input className="new-request-control" value={receivedAt} readOnly aria-readonly="true" />
                  <span className="new-request-hint">Подставляется автоматически (DEFAULT now())</span>
                </label>

                <label className={`new-request-field${errors.submissionMethod ? ' new-request-field--error' : ''}`}>
                  <span className="new-request-label">{required('Способ подачи заявки')}</span>
                  <select
                    className="new-request-control"
                    value={values.submissionMethod}
                    onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange({ submissionMethod: event.target.value })}
                    disabled={mode === 'edit'}
                  >
                    <option value="">Выберите способ подачи</option>
                    <option value="онлайн">онлайн</option>
                    <option value="в пункте">в пункте</option>
                    <option value="курьер">курьер</option>
                  </select>
                  {errorFor(errors, 'submissionMethod')}
                </label>
              </div>

              <label className={`new-request-field${errors.claimedDefect ? ' new-request-field--error' : ''}`}>
                <span className="new-request-label">{required('Заявленная неисправность')}</span>
                <textarea
                  className="new-request-control new-request-textarea"
                  value={values.claimedDefect}
                  onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange({ claimedDefect: event.target.value })}
                  placeholder="Опишите неисправность не короче 30 символов"
                  rows={3}
                  readOnly={mode === 'edit'}
                />
                <span className="new-request-hint">{values.claimedDefect.trim().length} символов, минимум 30</span>
                {errorFor(errors, 'claimedDefect')}
              </label>

              <label className="new-request-field">
                <span className="new-request-label">Состояние и комплектность при приёмке</span>
                <textarea
                  className="new-request-control new-request-textarea"
                  value={values.intakeCondition}
                  onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange({ intakeCondition: event.target.value })}
                  placeholder="Необязательно: царапины, комплектность, внешний вид"
                  rows={2}
                  readOnly={mode === 'edit'}
                />
              </label>
            </section>

            <section className="new-request-section">
              <h2>{mode === 'edit' ? 'Статус и выполнение' : 'Исполнение'}</h2>

              <div className="new-request-grid">
                <label className={`new-request-field${errors.statusId ? ' new-request-field--error' : ''}`}>
                  <span className="new-request-label">{required('Статус заявки')}</span>
                  <select
                    className="new-request-control"
                    value={values.statusId}
                    onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange({ statusId: event.target.value })}
                  >
                    <option value="">Выберите статус</option>
                    {statuses.map((status) => (
                      <option
                        key={status.id}
                        value={status.id}
                        disabled={status.name === 'Выдана' && !canIssue && String(status.id) !== values.statusId}
                      >
                        {status.name}
                      </option>
                    ))}
                  </select>
                  {errorFor(errors, 'statusId')}
                  {!canIssue && !locked ? (
                    <span className="new-request-hint">
                      Статус «Выдана» доступен только после полной оплаты заявки.
                    </span>
                  ) : null}
                </label>

                <label className={`new-request-field${errors.acceptedEmployeeId ? ' new-request-field--error' : ''}`}>
                  <span className="new-request-label">{required('Принявший сотрудник')}</span>
                  <SearchableSelect
                    options={employeeOptions}
                    value={values.acceptedEmployeeId}
                    onChange={(acceptedEmployeeId) => onChange({ acceptedEmployeeId })}
                    placeholder="Выберите сотрудника"
                    searchPlaceholder="Начните вводить ФИО или специализацию"
                    ariaLabel="Принявший сотрудник"
                  />
                  {errorFor(errors, 'acceptedEmployeeId')}
                </label>
              </div>

              <div className="new-request-grid">
                <label className={`new-request-field${errors.assignedEmployeeId ? ' new-request-field--error' : ''}`}>
                  <span className="new-request-label">
                    {assignedRequired ? required('Исполнитель') : 'Исполнитель'}
                  </span>
                  <SearchableSelect
                    options={assignedEmployeeOptions}
                    value={values.assignedEmployeeId}
                    onChange={(assignedEmployeeId) => onChange({ assignedEmployeeId })}
                    placeholder="— не назначен —"
                    searchPlaceholder="Начните вводить ФИО или специализацию"
                    ariaLabel="Исполнитель"
                  />
                  {assignedRequired ? (
                    <span className="new-request-hint">Для статуса «В ремонте» исполнитель обязателен.</span>
                  ) : null}
                  {errorFor(errors, 'assignedEmployeeId')}
                </label>

                <label className="new-request-field">
                  <span className="new-request-label">Плановая дата выдачи</span>
                  <input
                    type="date"
                    className={`new-request-control new-request-date-input${errors.plannedReadyOn ? ' new-request-control--error' : ''}`}
                    value={values.plannedReadyOn}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => onChange({ plannedReadyOn: event.target.value })}
                    onClick={(event) => {
                      const input = event.currentTarget;
                      if (typeof input.showPicker === 'function') {
                        try {
                          input.showPicker();
                        } catch {
                          input.focus();
                        }
                      } else {
                        input.focus();
                      }
                    }}
                  />
                  {errorFor(errors, 'plannedReadyOn')}
                </label>
              </div>

              {values.primaryOrderId ? (
                <div className="new-request-warranty">
                  <div className="new-request-warranty-title">
                    Гарантийный случай по заявке № {warrantyCoverage?.number ?? values.primaryOrderId}
                  </div>
                  {activeWarrantyWorks.length === 0 && activeWarrantyParts.length === 0 ? (
                    <div className="new-request-warranty-empty">
                      Действующих гарантийных работ и деталей не найдено.
                    </div>
                  ) : (
                    <div className="new-request-warranty-list">
                      {activeWarrantyWorks.map((work) => (
                        <div key={`w-${work.work_type_id}`} className="new-request-warranty-item">
                          <span>{work.name}</span>
                          <span>до {work.warranty_until ? formatDateOnly(work.warranty_until) : '—'}</span>
                        </div>
                      ))}
                      {activeWarrantyParts.map((part) => (
                        <div key={`p-${part.part_id}`} className="new-request-warranty-item">
                          <span>{part.name}</span>
                          <span>до {part.warranty_until ? formatDateOnly(part.warranty_until) : '—'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}

              {mode === 'edit' ? (
                <>
                  <label className={`new-request-field${errors.diagnosticsResult ? ' new-request-field--error' : ''}`}>
                    <span className="new-request-label">Результаты диагностики</span>
                    <textarea
                      className="new-request-control new-request-textarea"
                      value={values.diagnosticsResult}
                      onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange({ diagnosticsResult: event.target.value })}
                      placeholder="Необязательно: результаты диагностики"
                      rows={3}
                    />
                    {errorFor(errors, 'diagnosticsResult')}
                  </label>

                  <div className="new-request-grid">
                    <label className={`new-request-field${errors.issuedAt ? ' new-request-field--error' : ''}`}>
                      <span className="new-request-label">Дата и время выдачи</span>
                      <input
                        type="datetime-local"
                        className={`new-request-control new-request-date-input${errors.issuedAt ? ' new-request-control--error' : ''}`}
                        value={values.issuedAt}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange({ issuedAt: event.target.value })}
                        onClick={(event) => {
                          const input = event.currentTarget;
                          if (typeof input.showPicker === 'function') {
                            try {
                              input.showPicker();
                            } catch {
                              input.focus();
                            }
                          } else {
                            input.focus();
                          }
                        }}
                      />
                      {errorFor(errors, 'issuedAt')}
                    </label>
                  </div>
                </>
              ) : null}

              <p className="new-request-note">
                {mode === 'edit'
                  ? 'Изменения сохраняются коротким UPDATE по номеру заявки; номер и дата приёмки не меняются.'
                  : 'Суррогатный номер заявки не вводится: его присвоит база. Дата приёмки и дата выдачи по умолчанию берутся из DEFAULT; поле выдачи здесь не заполняется.'}
              </p>
            </section>

            {mode === 'edit' && order ? (
              <OrderDetailsSection order={order} onChanged={onOrderChanged ?? (() => undefined)} />
            ) : null}
            </fieldset>

            <div className="new-request-actions">
              {locked ? (
                <button type="button" className="new-request-secondary" onClick={onCancel}>
                  Вернуться к списку
                </button>
              ) : (
                <>
                  <button type="submit" className="new-request-primary" disabled={submitting}>
                    {submitting ? 'Сохранение…' : 'Сохранить'}
                  </button>
                  <button type="button" className="new-request-secondary" onClick={onCancel} disabled={submitting}>
                    Отмена
                  </button>
                </>
              )}
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
