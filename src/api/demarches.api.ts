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
    // Les services sont exposés via les organisations ou démarches
    try {
      const res = await apiClient.get<any[]>('/api/organisations');
      const services: ServiceAdministratif[] = [];
      res.data.forEach((org) => {
        if (org.services && Array.isArray(org.services)) {
          org.services.forEach((s: any) => {
            services.push({
              id: s.id,
              code: s.code,
              nom: s.nom,
              organisationNom: org.nom,
            });
          });
        }
      });
      return services;
    } catch {
      return [];
    }
  },
};

