import apiClient from './client';
import type {
  ClientDetails,
  DeviceDetails,
  DictionaryItem,
  PaginatedResponse,
  RepairOrderDetail,
  RepairOrderStats,
  RepairOrderListItem,
  WarrantyCandidate,
} from './types';

export interface RepairOrderFilters {
  search?: string;
  status_id?: number;
  device_type_id?: number;
  submission_method?: string;
  received_from?: string;
  received_to?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

export interface StatsFilters {
  received_from?: string;
  received_to?: string;
}

export interface CreateRepairOrderPayload {
  client_id: number;
  device_id: number;
  request_status_id: number;
  accepted_employee_id: number;
  assigned_employee_id?: number | null;
  primary_order_id?: number | null;
  submission_method: string;
  claimed_defect: string;
  intake_condition?: string | null;
  planned_ready_on?: string | null;
}

export interface UpdateRepairOrderPayload extends CreateRepairOrderPayload {
  diagnostics_result?: string | null;
  issued_at?: string | null;
  quality_rating?: number | null;
}

export interface WorkPayload {
  work_type_id: number;
  performed_on: string;
  actual_hours: number;
  price_at_work: number;
  warranty_voided?: boolean;
  note?: string | null;
}

export interface PartPayload {
  part_id: number;
  qty: number;
  price_at_install: number;
  warranty_voided?: boolean;
  installed_on: string;
}

export interface PaymentPayload {
  employee_id: number;
  amount: number;
  payment_method: string;
  purpose: string;
  paid_at?: string | null;
}

export interface RefundPayload {
  employee_id: number;
  amount: number;
  refund_method: string;
  refunded_at?: string | null;
}

export interface DeletePreview {
  id: number;
  number: number;
  client: ClientDetails;
  device: DeviceDetails;
  status: DictionaryItem;
  counts: {
    performed_work: number;
    installed_part: number;
    payment: number;
    refund: number;
    payment_total: string;
    warranty_orders: number;
    warranty_numbers: number[];
  };
}

const clean = (filters: RepairOrderFilters): RepairOrderFilters => {
  const result: RepairOrderFilters = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      result[key as keyof RepairOrderFilters] = value as never;
    }
  });

  return result;
};

export const repairOrdersApi = {
  getList: async (
    filters: RepairOrderFilters = {},
  ): Promise<PaginatedResponse<RepairOrderListItem>> => {
    const { data } = await apiClient.get<PaginatedResponse<RepairOrderListItem>>(
      '/repair-orders',
      { params: clean(filters) },
    );

    return data;
  },

  getWarrantyCandidates: async (
    deviceId: number,
    excludeOrderId?: number,
  ): Promise<WarrantyCandidate[]> => {
    const { data } = await apiClient.get<{ data: WarrantyCandidate[] }>(
      '/repair-orders/warranty-candidates',
      { params: { device_id: deviceId, exclude_order_id: excludeOrderId } },
    );

    return data.data;
  },

  getWarrantyCoverage: async (id: number): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.get<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}/warranty-coverage`,
    );

    return data.data;
  },

  getById: async (id: number): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.get<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}`,
    );

    return data.data;
  },

  getStats: async (filters: StatsFilters = {}): Promise<RepairOrderStats> => {
    const params: StatsFilters = {};

    if (filters.received_from) {
      params.received_from = filters.received_from;
    }

    if (filters.received_to) {
      params.received_to = filters.received_to;
    }

    const { data } = await apiClient.get<RepairOrderStats>(
      '/repair-orders/stats',
      { params },
    );

    return data;
  },

  create: async (
    payload: CreateRepairOrderPayload,
  ): Promise<{ id: number; number: number; received_at: string }> => {
    const { data } = await apiClient.post<{
      data: { id: number; number: number; received_at: string };
    }>('/repair-orders', payload);

    return data.data;
  },

  update: async (
    id: number,
    payload: UpdateRepairOrderPayload,
  ): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.patch<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}`,
      payload,
    );

    return data.data;
  },

  addWork: async (id: number, payload: WorkPayload): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.post<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}/works`,
      payload,
    );

    return data.data;
  },

  updateWork: async (
    id: number,
    oldWorkTypeId: number,
    payload: WorkPayload,
  ): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.patch<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}/works/${oldWorkTypeId}`,
      payload,
    );

    return data.data;
  },

  deleteWork: async (id: number, workTypeId: number): Promise<void> => {
    await apiClient.delete(`/repair-orders/${id}/works/${workTypeId}`);
  },

  addPart: async (id: number, payload: PartPayload): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.post<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}/parts`,
      payload,
    );

    return data.data;
  },

  updatePart: async (
    id: number,
    oldPartId: number,
    payload: PartPayload,
  ): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.patch<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}/parts/${oldPartId}`,
      payload,
    );

    return data.data;
  },

  deletePart: async (id: number, partId: number): Promise<void> => {
    await apiClient.delete(`/repair-orders/${id}/parts/${partId}`);
  },

  addPayment: async (id: number, payload: PaymentPayload): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.post<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}/payments`,
      payload,
    );

    return data.data;
  },

  addRefund: async (id: number, payload: RefundPayload): Promise<RepairOrderDetail> => {
    const { data } = await apiClient.post<{ data: RepairOrderDetail }>(
      `/repair-orders/${id}/refunds`,
      payload,
    );

    return data.data;
  },

  getDeletePreview: async (id: number): Promise<DeletePreview> => {
    const { data } = await apiClient.get<{ data: DeletePreview }>(
      `/repair-orders/${id}/delete-preview`,
    );

    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/repair-orders/${id}`);
  },
};
