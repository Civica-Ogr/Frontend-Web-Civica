import { apiClient } from './client';
import {
  DashboardResponsableDto,
  AgentChargeDto,
  Dossier,
  DecisionDossierRequest,
  ReassignationDossierRequest,
  ServiceAdministratif,
  UtilisateurAdminDto,
  CreateUserAdminRequest,
  UpdateUserAdminRequest,
} from '../types';

export const responsableApi = {
  // Récupérer les indicateurs clés de performance (KPIs)
  getDashboard: async (serviceId?: number): Promise<DashboardResponsableDto> => {
    const params = serviceId ? { serviceId } : {};
    const res = await apiClient.get<DashboardResponsableDto>('/api/responsable/dashboard', { params });
    return res.data;
  },

  // Récupérer la charge de travail des agents et sous-responsables du périmètre
  getAgentsCharge: async (serviceId?: number): Promise<AgentChargeDto[]> => {
    const params = serviceId ? { serviceId } : {};
    const res = await apiClient.get<AgentChargeDto[]>('/api/responsable/agents', { params });
    return res.data;
  },

  // Services du périmètre de supervision
  getServices: async (): Promise<ServiceAdministratif[]> => {
    const res = await apiClient.get<ServiceAdministratif[]>('/api/responsable/services');
    return res.data;
  },

  // Réassigner un dossier à un agent spécifique
  reassignerDossier: async (numeroSuivi: string, request: ReassignationDossierRequest): Promise<Dossier> => {
    const res = await apiClient.put<Dossier>(`/api/responsable/dossiers/${numeroSuivi}/reassigner`, request);
    return res.data;
  },

  // Validation hiérarchique de second niveau
  validerHierarchique: async (numeroSuivi: string, request: DecisionDossierRequest): Promise<Dossier> => {
    const res = await apiClient.put<Dossier>(`/api/responsable/dossiers/${numeroSuivi}/decision-hierarchique`, request);
    return res.data;
  },

  // Gestion d'équipe de l'organisation (ROLE_RESPONSABLE uniquement)
  getEquipe: async (): Promise<UtilisateurAdminDto[]> => {
    const res = await apiClient.get<UtilisateurAdminDto[]>('/api/responsable/equipe');
    return res.data;
  },

  createMembreEquipe: async (payload: CreateUserAdminRequest): Promise<UtilisateurAdminDto> => {
    const res = await apiClient.post<UtilisateurAdminDto>('/api/responsable/equipe', payload);
    return res.data;
  },

  updateMembreEquipe: async (id: number, payload: UpdateUserAdminRequest): Promise<UtilisateurAdminDto> => {
    const res = await apiClient.put<UtilisateurAdminDto>(`/api/responsable/equipe/${id}`, payload);
    return res.data;
  },

  toggleMembreEquipeActif: async (id: number): Promise<UtilisateurAdminDto> => {
    const res = await apiClient.patch<UtilisateurAdminDto>(`/api/responsable/equipe/${id}/toggle-actif`);
    return res.data;
  },
};
