import { ApiError } from '../api/client';

/**
 * Имена столбцов PostgreSQL → имена полей формы.
 * Нужны, чтобы ответ 422 с field=planned_ready_on попал к plannedReadyOn.
 */
const FIELD_MAP: Record<string, string> = {
  email: 'email',
  phone: 'phone',
  last_name: 'last_name',
  first_name: 'first_name',
  middle_name: 'middle_name',
  city: 'city',
  serial_number: 'serialNumber',
  produced_year: 'producedYear',
  device_model_id: 'modelId',
  device_type_id: 'typeId',
  note: 'note',
  client_id: 'clientId',
  device_id: 'deviceId',
  request_status_id: 'statusId',
  accepted_employee_id: 'acceptedEmployeeId',
  assigned_employee_id: 'assignedEmployeeId',
  primary_order_id: 'primaryOrderId',
  submission_method: 'submissionMethod',
  claimed_defect: 'claimedDefect',
  intake_condition: 'intakeCondition',
  planned_ready_on: 'plannedReadyOn',
  diagnostics_result: 'diagnosticsResult',
  issued_at: 'issuedAt',
  quality_rating: 'qualityRating',
  work_type_id: 'workTypeId',
  actual_hours: 'actualHours',
  price_at_work: 'priceAtWork',
  repair_order_id: 'repairOrderId',
};

export const formFieldForDatabase = (field: string | null | undefined): string | null => {
  if (!field) {
    return null;
  }

  return FIELD_MAP[field] ?? field;
};

/** Раскладывает ApiError на ошибку поля или общее сообщение. */
export const applyApiError = (
  error: unknown,
  setFieldError: (field: string, message: string) => void,
  setGeneralError: (message: string) => void,
): void => {
  if (!(error instanceof ApiError)) {
    setGeneralError(error instanceof Error ? error.message : 'Не удалось сохранить');
    return;
  }

  const field = formFieldForDatabase(error.field);

  if (field) {
    setFieldError(field, error.message);
    return;
  }

  setGeneralError(error.message);
};
