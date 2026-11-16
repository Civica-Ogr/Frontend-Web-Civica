import { apiClient } from './client';
import { ChangePasswordRequest, UpdateProfileRequest, Utilisateur } from '../types';

export const profilApi = {
  getProfil: async (): Promise<Utilisateur> => {
    const res = await apiClient.get<Utilisateur>('/api/profil');
    return res.data;
  },

  updateProfil: async (data: UpdateProfileRequest): Promise<Utilisateur> => {
    const res = await apiClient.put<Utilisateur>('/api/profil', data);
    return res.data;
  },

  changePassword: async (data: ChangePasswordRequest): Promise<{ message: string }> => {
    const res = await apiClient.put<{ message: string }>('/api/profil/password', data);
    return res.data;
  },
};
