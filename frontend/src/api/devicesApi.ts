import apiClient from './client';
import type { DeviceListItem, DeviceModelItem, PaginatedResponse } from './types';

export interface DeviceFilters {
  search?: string;
  device_type_id?: number;
  manufacturer?: string;
  available_only?: boolean;
  sort?: string;
  order?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

export interface CreateDevicePayload {
  serial_number?: string | null;
  device_model_id: number;
  produced_year?: number | null;
  note?: string | null;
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

  getModels: async (deviceTypeId?: number): Promise<DeviceModelItem[]> => {
    const { data } = await apiClient.get<{ data: DeviceModelItem[] }>('/device-models', {
      params: deviceTypeId ? { device_type_id: deviceTypeId } : {},
    });

    return data.data;
  },

  create: async (payload: CreateDevicePayload): Promise<{ id: number }> => {
    const { data } = await apiClient.post<{ data: { id: number } }>('/devices', payload);

    return data.data;
  },
};
