import apiClient from './client';
import type { DeviceListItem, PaginatedResponse } from './types';

export interface DeviceFilters {
  search?: string;
  device_type_id?: number;
  manufacturer?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

const clean = (filters: DeviceFilters): DeviceFilters => {
  const result: DeviceFilters = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      result[key as keyof DeviceFilters] = value as never;
    }
  });

  return result;
};

export const devicesApi = {
  getList: async (
    filters: DeviceFilters = {},
  ): Promise<PaginatedResponse<DeviceListItem>> => {
    const { data } = await apiClient.get<PaginatedResponse<DeviceListItem>>(
      '/devices',
      { params: clean(filters) },
    );

    return data;
  },
};
