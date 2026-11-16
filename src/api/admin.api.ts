import { apiClient } from './client';
import {
  AdminDashboardStatsDto,
  UtilisateurAdminDto,
  CreateUserAdminRequest,
  UpdateUserAdminRequest,
  CreateOrganisationRequest,
  UpdateOrganisationRequest,
  OrganisationType,
  CreateOrganisationTypeRequest,
  UpdateOrganisationTypeRequest,
  CreateServiceRequest,
  UpdateServiceRequest,
  CreateDemarcheRequest,
  UpdateDemarcheRequest,
  Organisation,
  ServiceAdministratif,
  Demarche,
} from '../types';

export const adminApi = {
  // Récupérer les statistiques globales de la plateforme
  getStats: async (): Promise<AdminDashboardStatsDto> => {
    const res = await apiClient.get<AdminDashboardStatsDto>('/api/admin/stats');
    return res.data;
  },

  // Utilisateurs
  getAllUsers: async (): Promise<UtilisateurAdminDto[]> => {
    const res = await apiClient.get<UtilisateurAdminDto[]>('/api/admin/users');
    return res.data;
  },

  lookupUserByEmail: async (email: string): Promise<UtilisateurAdminDto> => {
    const res = await apiClient.get<UtilisateurAdminDto>('/api/admin/users/lookup', {
      params: { email: email.trim() },
    });
    return res.data;
  },

  createUser: async (data: CreateUserAdminRequest): Promise<UtilisateurAdminDto> => {
    const res = await apiClient.post<UtilisateurAdminDto>('/api/admin/users', data);
    return res.data;
  },

  updateUser: async (id: number, data: UpdateUserAdminRequest): Promise<UtilisateurAdminDto> => {
    const res = await apiClient.put<UtilisateurAdminDto>(`/api/admin/users/${id}`, data);
    return res.data;
  },

  toggleUserStatus: async (id: number): Promise<UtilisateurAdminDto> => {
    const res = await apiClient.put<UtilisateurAdminDto>(`/api/admin/users/${id}/toggle-status`);
    return res.data;
  },

  // Organisations & Services
  getOrganisations: async (): Promise<Organisation[]> => {
    const res = await apiClient.get<Organisation[]>('/api/admin/organisations');
    return res.data;
  },

  createOrganisation: async (data: CreateOrganisationRequest): Promise<Organisation> => {
    const res = await apiClient.post<Organisation>('/api/admin/organisations', data);
    return res.data;
  },

  updateOrganisation: async (id: number, data: UpdateOrganisationRequest): Promise<Organisation> => {
    const res = await apiClient.put<Organisation>(`/api/admin/organisations/${id}`, data);
    return res.data;
  },

  deleteOrganisation: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/admin/organisations/${id}`);
  },

  toggleOrganisationStatus: async (id: number): Promise<Organisation> => {
    const res = await apiClient.put<Organisation>(`/api/admin/organisations/${id}/toggle-status`);
    return res.data;
  },

  getServices: async (): Promise<ServiceAdministratif[]> => {
    const res = await apiClient.get<ServiceAdministratif[]>('/api/admin/services');
    return res.data;
  },

  createService: async (data: CreateServiceRequest): Promise<ServiceAdministratif> => {
    const res = await apiClient.post<ServiceAdministratif>('/api/admin/services', data);
    return res.data;
  },

  updateService: async (id: number, data: UpdateServiceRequest): Promise<ServiceAdministratif> => {
    const res = await apiClient.put<ServiceAdministratif>(`/api/admin/services/${id}`, data);
    return res.data;
  },

  deleteService: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/admin/services/${id}`);
  },

  toggleServiceStatus: async (id: number): Promise<ServiceAdministratif> => {
    const res = await apiClient.put<ServiceAdministratif>(`/api/admin/services/${id}/toggle-status`);
    return res.data;
  },

  // Démarches
  getDemarches: async (): Promise<Demarche[]> => {
    const res = await apiClient.get<Demarche[]>('/api/admin/demarches');
    return res.data;
  },

  createDemarche: async (data: CreateDemarcheRequest): Promise<Demarche> => {
    const res = await apiClient.post<Demarche>('/api/admin/demarches', data);
    return res.data;
  },

  updateDemarche: async (id: number, data: UpdateDemarcheRequest): Promise<Demarche> => {
    const res = await apiClient.put<Demarche>(`/api/admin/demarches/${id}`, data);
    return res.data;
  },

  deleteDemarche: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/admin/demarches/${id}`);
  },

  toggleDemarcheStatus: async (id: number): Promise<Demarche> => {
    const res = await apiClient.put<Demarche>(`/api/admin/demarches/${id}/toggle-status`);
    return res.data;
  },

  // Types d'organisations
  getOrganisationTypes: async (): Promise<OrganisationType[]> => {
    const res = await apiClient.get<OrganisationType[]>('/api/admin/organisation-types');
    return res.data;
  },

  createOrganisationType: async (data: CreateOrganisationTypeRequest): Promise<OrganisationType> => {
    const res = await apiClient.post<OrganisationType>('/api/admin/organisation-types', data);
    return res.data;
  },

  updateOrganisationType: async (id: number, data: UpdateOrganisationTypeRequest): Promise<OrganisationType> => {
    const res = await apiClient.put<OrganisationType>(`/api/admin/organisation-types/${id}`, data);
    return res.data;
  },

  toggleOrganisationTypeStatus: async (id: number): Promise<OrganisationType> => {
    const res = await apiClient.put<OrganisationType>(`/api/admin/organisation-types/${id}/toggle-status`);
    return res.data;
  },

  deleteOrganisationType: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/admin/organisation-types/${id}`);
  },
};
