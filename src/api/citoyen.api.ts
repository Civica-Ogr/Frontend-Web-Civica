import { apiClient } from './client';
import { Dossier, DepotDossierRequest, PieceJustificative } from '../types';

export const citoyenApi = {
  // Dépôt initial du dossier
  deposerDossier: async (data: DepotDossierRequest): Promise<Dossier> => {
    const res = await apiClient.post<Dossier>('/api/citoyen/dossiers/depot', data);
    return res.data;
  },

  // Téléversement d'une pièce justificative
  ajouterPiece: async (numeroSuivi: string, intitule: string, file: File): Promise<PieceJustificative> => {
    const formData = new FormData();
    formData.append('file', file);
    if (intitule) {
      formData.append('intitule', intitule);
    }
    const res = await apiClient.post<PieceJustificative>(
      `/api/citoyen/dossiers/${encodeURIComponent(numeroSuivi)}/pieces`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return res.data;
  },

  // Suivi public en temps réel (accessible à tous avec le numéro de suivi)
  suivreDossierPublic: async (numeroSuivi: string): Promise<Dossier> => {
    const res = await apiClient.get<Dossier>(
      `/api/citoyen/dossiers/suivi/${encodeURIComponent(numeroSuivi.trim())}`
    );
    return res.data;
  },

  // Consultation de tous les dossiers du citoyen connecté
  getMesDossiers: async (): Promise<Dossier[]> => {
    const res = await apiClient.get<Dossier[]>('/api/citoyen/dossiers');
    return res.data;
  },
};

