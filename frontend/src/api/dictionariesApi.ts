import apiClient from './client';
import type { DictionaryItem, EmployeeItem, PartItem, WorkTypeItem } from './types';

interface DictionaryResponse {
  data: DictionaryItem[];
}

interface WorkTypesResponse {
  data: WorkTypeItem[];
}

interface PartsResponse {
  data: PartItem[];
}

const getList = async <T>(url: string): Promise<T[]> => {
  const { data } = await apiClient.get<{ data: T[] }>(url);

  return data.data;
};

export const dictionariesApi = {
  getStatuses: async (): Promise<DictionaryItem[]> => {
    const { data } = await apiClient.get<DictionaryResponse>('/request-statuses');

    return data.data;
  },

  getDeviceTypes: async (): Promise<DictionaryItem[]> => {
    const { data } = await apiClient.get<DictionaryResponse>('/device-types');

    return data.data;
  },

  getWorkTypes: async (): Promise<WorkTypeItem[]> => {
    const { data } = await apiClient.get<WorkTypesResponse>('/work-types');

    return data.data;
  },

  getParts: async (): Promise<PartItem[]> => {
    const { data } = await apiClient.get<PartsResponse>('/parts');

    return data.data;
  },

  getEmployees: async (): Promise<EmployeeItem[]> => getList<EmployeeItem>('/employees'),
};
