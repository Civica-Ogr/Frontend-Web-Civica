// Types TypeScript pour la plateforme CIVICA (synchronisés avec les DTOs backend Spring Boot)

export type Role = 'ROLE_CITOYEN' | 'ROLE_AGENT' | 'ROLE_RESPONSABLE' | 'ROLE_SUPER_ADMIN';

export type StatutDossier =
  | 'BROUILLON'
  | 'SOUMIS'
  | 'EN_VERIFICATION'
  | 'TRANSFERE'
  | 'VALIDE'
  | 'REJETE'
  | 'RETIRE';

export type StatutPiece = 'EN_ATTENTE' | 'CONFORME' | 'NON_CONFORME';

export interface Utilisateur {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  role: Role;
  emailVerifie?: boolean;
  serviceId?: number;
  serviceNom?: string;
}

export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  role: Role;
  serviceId?: number;
  serviceNom?: string;
}

export interface Demarche {
  id?: number;
  code: string;
  titre: string;
  description: string;
  delaiIndicatifJours: number;
  actif: boolean;
}

export interface ServiceAdministratif {
  id: number;
  code: string;
  nom: string;
  organisationNom?: string;
}

export interface PieceJustificative {
  id: number;
  intitule: string;
  typeMime: string;
  nomFichierStocke: string;
  tailleOctets: number;
  statutValidation: StatutPiece;
  observationsIa?: string;
  urlTelechargement: string;
  uploadedAt: string;
}

export interface HistoriqueDossier {
  id: number;
  agentNom: string;
  serviceSourceNom?: string;
  serviceCibleNom?: string;
  statutPrecedent?: StatutDossier;
  nouveauStatut: StatutDossier;
  actionEffectuee: string;
  commentaire?: string;
  timestamp: string;
}

export interface Dossier {
  id: number;
  numeroSuivi: string;
  citoyenId: number;
  citoyenNomComplet: string;
  citoyenEmail: string;
  citoyenTelephone?: string;
  demarcheCode: string;
  demarcheTitre: string;
  delaiIndicatifJours: number;
  serviceCourantId?: number;
  serviceCourantNom?: string;
  organisationNom?: string;
  statut: StatutDossier;
  priorite: string;
  motifRejet?: string;
  createdAt: string;
  updatedAt: string;
  pieces: PieceJustificative[];
  historiques: HistoriqueDossier[];
}

export interface DepotDossierRequest {
  demarcheCode: string;
  serviceId?: number;
  priorite?: string;
}

export interface LoginRequest {
  identifiant: string;
  password: string;
}

export interface SignupRequest {
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  password: string;
}

export interface VerifyEmailRequest {
  email: string;
  code: string;
}

export interface ResendCodeRequest {
  email: string;
}

