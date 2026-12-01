import apiClient from './client';
import type { ClientListItem, PaginatedResponse } from './types';

export interface ClientFilters {
  search?: string;
  city?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

const clean = (filters: ClientFilters): ClientFilters => {
  const result: ClientFilters = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      result[key as keyof ClientFilters] = value as never;
    }
  });

  return result;
};

export interface CreateClientPayload {
  email: string;
  last_name: string;
  first_name: string;
  middle_name?: string | null;
  phone: string;
  city: string;
}

export const clientsApi = {
  getList: async (
    filters: ClientFilters = {},
  ): Promise<PaginatedResponse<ClientListItem>> => {
    const { data } = await apiClient.get<PaginatedResponse<ClientListItem>>(
      '/clients',
      { params: clean(filters) },
    );

    return data;
  },

  create: async (payload: CreateClientPayload): Promise<ClientListItem> => {
    const { data } = await apiClient.post<{ data: ClientListItem }>('/clients', payload);

    return data.data;
  },
};
