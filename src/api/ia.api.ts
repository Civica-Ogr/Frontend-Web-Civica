import { apiClient } from './client';
import type {
  AiSuggestionDto,
  AuditCompletudeDto,
  CivicaIaChatRequest,
  CivicaIaChatResponse,
  IaStatusDto,
  PrecheckCompletudeRequest,
  ReformulateRejectionRequest,
  ReformulateRejectionResponse,
} from '../types';

export const iaApi = {
  /**
   * Statut du moteur Civica IA (Gemini Free API ou fallback déterministe).
   */
  getStatus: async (): Promise<IaStatusDto> => {
    const response = await apiClient.get<IaStatusDto>('/api/ia/status');
    return response.data;
  },

  /**
   * Assistant conversationnel contextuel (Web & Mobile, accessible avec ou sans session).
   */
  chat: async (request: CivicaIaChatRequest): Promise<CivicaIaChatResponse> => {
    const response = await apiClient.post<CivicaIaChatResponse>('/api/ia/chat', request);
    return response.data;
  },

  /**
   * Pré-contrôle IA de complétude avant soumission officielle d'un dossier.
   */
  precheckCompletude: async (request: PrecheckCompletudeRequest): Promise<AuditCompletudeDto> => {
    const response = await apiClient.post<AuditCompletudeDto>('/api/ia/precheck-completude', request);
    return response.data;
  },

  /**
   * Audit IA de complétude sur un dossier déposé (réservé au personnel habilité).
   */
  auditerDossier: async (numeroSuivi: string): Promise<AuditCompletudeDto> => {
    const response = await apiClient.get<AuditCompletudeDto>(
      `/api/ia/dossiers/${encodeURIComponent(numeroSuivi)}/audit`
    );
    return response.data;
  },

  /**
   * Reformulation pédagogique et courtoise d'un motif de rejet technique (Chapitre 8 §B).
   */
  reformulerRejet: async (
    numeroSuivi: string,
    request?: ReformulateRejectionRequest
  ): Promise<ReformulateRejectionResponse> => {
    const response = await apiClient.post<ReformulateRejectionResponse>(
      `/api/ia/dossiers/${encodeURIComponent(numeroSuivi)}/reformuler-rejet`,
      request ?? {}
    );
    return response.data;
  },

  /**
   * Journal d'audit des suggestions IA enregistrées dans la table ai_suggestions.
   */
  getRecentSuggestions: async (): Promise<AiSuggestionDto[]> => {
    const response = await apiClient.get<AiSuggestionDto[]>('/api/ia/suggestions');
    return response.data;
  },

  /**
   * Enregistre l'acceptation ou le rejet humain d'une suggestion IA (traçabilité validateur).
   */
  recordFeedback: async (id: number, accepted: boolean): Promise<AiSuggestionDto> => {
    const response = await apiClient.post<AiSuggestionDto>(`/api/ia/suggestions/${id}/feedback`, {
      accepted,
    });
    return response.data;
  },
};

