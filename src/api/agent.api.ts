import { apiClient } from './client';
import {
  Dossier,
  StatutDossier,
  DecisionDossierRequest,
  TransfertDossierRequest,
  AuditCompletudeDto,
  SuggestionRejetResponse,
  ServiceAdministratif,
  Organisation,
} from '../types';

export const agentApi = {
  // Récupérer les dossiers à instruire du service ou de l'organisation
  getDossiersAInstruire: async (statut?: StatutDossier, serviceId?: number): Promise<Dossier[]> => {
    const params: Record<string, string | number> = {};
    if (statut) params.statut = statut;
    if (serviceId) params.serviceId = serviceId;
    const res = await apiClient.get<Dossier[]>('/api/agent/dossiers', { params });
    return res.data;
  },

  // Prendre en charge un dossier (passe en EN_VERIFICATION)
  prendreEnCharge: async (numeroSuivi: string): Promise<Dossier> => {
    const res = await apiClient.put<Dossier>(`/api/agent/dossiers/${numeroSuivi}/prendre-en-charge`);
    return res.data;
  },

  // Rendre une décision formelle (Valider ou Rejeter avec motif)
  rendreDecision: async (numeroSuivi: string, request: DecisionDossierRequest): Promise<Dossier> => {
    const res = await apiClient.put<Dossier>(`/api/agent/dossiers/${numeroSuivi}/decision`, request);
    return res.data;
  },

  // Transférer le dossier vers un autre service administratif
  transfererDossier: async (numeroSuivi: string, request: TransfertDossierRequest): Promise<Dossier> => {
    const res = await apiClient.put<Dossier>(`/api/agent/dossiers/${numeroSuivi}/transferer`, request);
    return res.data;
  },

  // Assistance IA : Audit de complétude du dossier
  auditerDossierParIa: async (numeroSuivi: string): Promise<AuditCompletudeDto> => {
    const res = await apiClient.get<AuditCompletudeDto>(`/api/agent/dossiers/${numeroSuivi}/audit-ia`);
    return res.data;
  },

  // Assistance IA : Suggestion intelligente de motif de rejet
  suggererMotifRejet: async (numeroSuivi: string, contexte?: string): Promise<SuggestionRejetResponse> => {
    const res = await apiClient.post<SuggestionRejetResponse>(`/api/agent/dossiers/${numeroSuivi}/suggerer-rejet`, {
      contexte: contexte || '',
    });
    return res.data;
  },

  // Lister les organisations publiques
  getOrganisations: async (): Promise<Organisation[]> => {
    const res = await apiClient.get<Organisation[]>('/api/organisations');
    return res.data;
  },

  // Lister les services pour une organisation (pour transferts)
  getServicesByOrganisation: async (orgId: number): Promise<ServiceAdministratif[]> => {
    const res = await apiClient.get<ServiceAdministratif[]>(`/api/organisations/${orgId}/services`);
    return res.data;
  },
};
