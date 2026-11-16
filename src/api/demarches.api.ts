import { apiClient } from './client';
import { Demarche, ServiceAdministratif } from '../types';

export const demarchesApi = {
  getDemarches: async (): Promise<Demarche[]> => {
    const res = await apiClient.get<Demarche[]>('/api/demarches');
    return res.data;
  },

  getDemarcheByCode: async (code: string): Promise<Demarche> => {
    const res = await apiClient.get<Demarche>(`/api/demarches/${code}`);
    return res.data;
  },

  getServices: async (): Promise<ServiceAdministratif[]> => {
    try {
      const res = await apiClient.get<ServiceAdministratif[]>('/api/organisations/services');
      return res.data;
    } catch {
      return [];
    }
  },
};

