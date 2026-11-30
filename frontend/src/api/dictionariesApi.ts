import apiClient from './client';
import type { DictionaryItem, WorkTypeItem } from './types';

interface DictionaryResponse {
  data: DictionaryItem[];
}

interface WorkTypesResponse {
  data: WorkTypeItem[];
}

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
};
