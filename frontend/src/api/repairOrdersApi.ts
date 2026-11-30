import apiClient from './client';
import type {
  PaginatedResponse,
  RepairOrderDetail,
  RepairOrderListItem,
  RepairOrderStats,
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
};
