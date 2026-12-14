/**
 * Типы ответов backend (Laravel API, префикс /api).
 * Описаны ровно те поля, которые отдаёт сервер: суммы — строки,
 * даты — ISO 8601, отсутствующие значения — null.
 */

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface DictionaryItem {
  id: number;
  name: string;
}

export type SubmissionMethod = 'онлайн' | 'в пункте' | 'курьер';

export interface ClientShort {
  id: number;
  full_name: string;
  phone: string;
}

export interface DeviceShort {
  serial_number: string | null;
  model: string;
  type: string;
}

/** Элемент списка заявок (GET /repair-orders). */
export interface RepairOrderListItem {
  id: number;
  number: number;
  primary_order_id: number | null;
  client: ClientShort;
  device: DeviceShort;
  status: DictionaryItem;
  submission_method: SubmissionMethod;
  claimed_defect: string;
  received_at: string;
  planned_ready_on: string | null;
  issued_at: string | null;
  accepted_employee: string;
  assigned_employee: string;
}

export interface ClientDetails {
  id: number;
  last_name: string;
  first_name: string;
  middle_name: string | null;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  registered_at: string;
}

export interface DeviceDetails {
  id: number;
  serial_number: string | null;
  model_id: number;
  model: string;
  manufacturer: string;
  type_id: number;
  type: string;
  produced_year: number | null;
  note: string | null;
}

export interface EmployeeShort {
  id: number;
  full_name: string;
  specialization: string;
}

export interface EmployeeItem extends EmployeeShort {}

export interface DeviceModelItem {
  id: number;
  name: string;
  manufacturer: string | null;
  released_year: number | null;
  type_id: number;
  type: string;
}

export interface PerformedWork {
  work_type_id: number;
  name: string;
  norm_hours: string | null;
  actual_hours: string | null;
  price: string;
  warranty_days: number | null;
  warranty_until: string | null;
  warranty_voided: boolean;
  performed_on: string;
  note: string | null;
}

export interface InstalledPart {
  part_id: number;
  article: string;
  name: string;
  qty: number;
  price: string;
  total: string;
  warranty_days: number | null;
  warranty_until: string | null;
  warranty_voided: boolean;
  installed_on: string;
}

export interface Payment {
  payment_id: number;
  paid_at: string;
  amount: string;
  payment_method: string;
  purpose: string;
  employee: EmployeeShort | null;
}

export interface Refund {
  refund_id: number;
  refunded_at: string;
  amount: string;
  refund_method: string;
  employee: EmployeeShort | null;
}

export interface RepairOrderTotals {
  works_total: string;
  parts_total: string;
  paid_total: string;
  refunded_total: string;
  net_paid: string;
  refund_due: string;
}

/** Карточка заявки (GET /repair-orders/{id}). */
export interface RepairOrderDetail {
  id: number;
  number: number;
  primary_order_id: number | null;
  warranty_active: boolean;
  status: DictionaryItem;
  submission_method: SubmissionMethod;
  claimed_defect: string;
  intake_condition: string | null;
  diagnostics_result: string | null;
  received_at: string;
  planned_ready_on: string | null;
  issued_at: string | null;
  client: ClientDetails;
  device: DeviceDetails;
  accepted_employee: EmployeeShort;
  assigned_employee: EmployeeShort | null;
  works: PerformedWork[];
  parts: InstalledPart[];
  payments: Payment[];
  refunds: Refund[];
  totals: RepairOrderTotals;
}

/** Элемент списка клиентов (GET /clients). */
export interface ClientListItem {
  id: number;
  last_name: string;
  first_name: string;
  middle_name: string | null;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  registered_at: string;
  orders_count: number;
}

/** Элемент списка устройств (GET /devices). */
export interface DeviceListItem {
  id: number;
  serial_number: string | null;
  produced_year: number | null;
  note: string | null;
  model: {
    id: number;
    name: string;
    manufacturer: string;
    released_year: number | null;
  };
  type: DictionaryItem;
  orders_count: number;
}

export interface WorkTypeItem {
  id: number;
  name: string;
  norm_hours: string;
  price: string;
  warranty_days: number;
}

export interface PartItem {
  id: number;
  article: string;
  name: string;
  price: string;
  stock_qty: number;
  warranty_days: number | null;
}

/** Итоги периода для экрана статистики (GET /repair-orders/stats). */
export interface RepairOrderStatsTotals {
  orders: number;
  revenue: string;
  average: string;
  min: string;
  max: string;
}

/** Разбивка выручки по типу устройства. */
export interface RepairOrderStatsRow extends RepairOrderStatsTotals {
  id: number;
  name: string;
}

export interface RepairOrderStats {
  totals: RepairOrderStatsTotals;
  by_device_type: RepairOrderStatsRow[];
}

/** Заявка-кандидат для гарантийного обращения. */
export interface WarrantyCandidate {
  id: number;
  number: number;
  received_at: string;
  status: string;
  warranty_until: string | null;
}
