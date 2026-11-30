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
};
