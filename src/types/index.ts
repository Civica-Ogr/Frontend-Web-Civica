// Types TypeScript pour la plateforme CIVICA (synchronisés avec les DTOs backend Spring Boot)

export type Role =
  | 'ROLE_CITOYEN'
  | 'ROLE_AGENT'
  | 'ROLE_SOUS_RESPONSABLE'
  | 'ROLE_RESPONSABLE'
  | 'ROLE_SUPER_ADMIN';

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
  actif?: boolean;
  emailVerifie?: boolean;
  serviceId?: number;
  serviceNom?: string;
  organisationId?: number;
  organisationNom?: string;
  createdAt?: string;
}

export interface UpdateProfileRequest {
  nom: string;
  prenom: string;
  telephone?: string;
}

export interface ChangePasswordRequest {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
  confirmationMotDePasse?: string;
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
  organisationId?: number;
  organisationNom?: string;
}

export interface Organisation {
  id: number;
  code: string;
  nom: string;
  typeOrganisation: string;
  actif: boolean;
  createdAt?: string;
}

export interface ServiceAdministratif {
  id: number;
  code: string;
  nom: string;
  organisationId?: number;
  organisationCode?: string;
  organisationNom?: string;
  actif?: boolean;
}

export interface Demarche {
  id?: number;
  code: string;
  titre: string;
  description: string;
  delaiIndicatifJours: number;
  actif: boolean;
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
  numeroSuivi?: string;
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
  paye?: boolean;
  paiementConfirme?: Paiement | null;
  pieces: PieceJustificative[];
  historiques: HistoriqueDossier[];
}

export interface DepotDossierRequest {
  demarcheCode: string;
  serviceId?: number;
  priorite?: string;
  varianteCircuit?: string;
  paiementReference?: string;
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

// Types Espace Agent & Responsable & Admin
export interface DecisionDossierRequest {
  statut: StatutDossier;
  motifRejet?: string;
  commentaire?: string;
}

export interface TransfertDossierRequest {
  serviceCibleId: number;
  commentaire?: string;
}

export interface AuditCompletudeDto {
  numeroSuivi: string;
  demarcheCode: string;
  demarcheTitre: string;
  scoreCompletude: number; // 0 à 100
  complet: boolean;
  piecesDetectees: string[];
  piecesManquantes: string[];
  recommandations: string[];
  syntheseAnalyse: string;
  avisIa: 'FAVORABLE' | 'DEFAVORABLE' | 'COMPLEMENT_REQUIS' | string;
  sourceProvider?: 'GEMINI_API' | 'FALLBACK_DETERMINISTE' | string;
  modeleUtilise?: string;
  modeDegrade?: boolean;
  niveauConfiance?: string;
  latenceMs?: number;
  suggestionId?: number;
}

export interface SuggestionRejetResponse {
  numeroSuivi: string;
  suggestionMotif: string;
}

export interface AgentChargeDto {
  agentId: number;
  nomComplet: string;
  email: string;
  telephone?: string;
  role?: Role;
  serviceId?: number;
  serviceNom?: string;
  dossiersEnCours: number;
  dossiersTraitesTotal: number;
  actif: boolean;
}

export interface DashboardResponsableDto {
  codeService: string;
  nomService: string;
  nomOrganisation: string;
  totalDossiers: number;
  dossiersEnAttente: number;
  dossiersEnCours: number;
  dossiersValides: number;
  dossiersRejetes: number;
  dossiersTransferes: number;
  tauxValidation: number;
  tauxRejet: number;
  delaiMoyenJours: number;
  nombreDossiersEnRetard: number;
  repartitionParDemarche: Record<string, number>;
  agentsCharge: AgentChargeDto[];
  dossiersEnSouffrance: Dossier[];
}

export interface ReassignationDossierRequest {
  agentId: number;
  noteResponsable?: string;
}

// Types Espace Admin
export interface AdminDashboardStatsDto {
  totalOrganisations: number;
  organisationsActives: number;
  totalServices: number;
  servicesActifs: number;
  totalDemarches: number;
  demarchesActives: number;
  totalUtilisateurs: number;
  totalCitoyens: number;
  totalAgents: number;
  totalSousResponsables?: number;
  totalResponsables: number;
  organisationsParType: Record<string, number>;
  servicesParOrganisation: Record<string, number>;
}

export interface UtilisateurAdminDto {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  role: Role;
  actif: boolean;
  emailVerifie: boolean;
  serviceId?: number;
  serviceNom?: string;
  organisationId?: number;
  organisationNom?: string;
  createdAt: string;
}

export interface CreateUserAdminRequest {
  email: string;
  nom: string;
  prenom: string;
  telephone?: string;
  motDePasse?: string;
  role: Role;
  serviceId?: number;
  organisationId?: number;
}

export interface UpdateUserAdminRequest {
  role?: Role;
  serviceId?: number;
  organisationId?: number;
  actif?: boolean;
}

export interface OrganisationType {
  id: number;
  code: string;
  libelle: string;
  description?: string;
  actif: boolean;
  createdAt: string;
}

export interface CreateOrganisationTypeRequest {
  code?: string;
  libelle: string;
  description?: string;
}

export interface UpdateOrganisationTypeRequest {
  libelle: string;
  description?: string;
  actif?: boolean;
}

export interface CreateOrganisationRequest {
  code: string;
  nom: string;
  typeOrganisation: string;
  responsableEmail?: string;
}

export interface UpdateOrganisationRequest {
  code: string;
  nom: string;
  typeOrganisation: string;
  actif?: boolean;
}

export interface CreateServiceRequest {
  organisationId: number;
  code: string;
  nom: string;
}

export interface UpdateServiceRequest {
  organisationId?: number;
  code: string;
  nom: string;
  actif?: boolean;
}

export interface CreateDemarcheRequest {
  code: string;
  titre: string;
  description?: string;
  delaiIndicatifJours?: number;
}

// ============================================================================
// LIVRABLES 14 & 15 — PAIEMENTS SIMULÉS, ALLOCATIONS, WALLETS & RETRAITS 4 YEUX
// ============================================================================

export type ModePaiement = 'MOMO' | 'OM' | 'CARTE_BANCAIRE' | 'COMPTE_BANCAIRE';
export type StatutPaiement = 'EN_ATTENTE' | 'CONFIRME' | 'ECHOUE';
export type StatutRetrait = 'DEMANDE' | 'EXECUTE' | 'REFUSE';

export interface AllocationRule {
  organisationCode: string;
  organisationNom: string;
  libelleQuotePart: string;
  pourcentage: number;
  montantPrevu: number;
}

export interface BaremePaiement {
  demarcheCode: string;
  demarcheTitre: string;
  varianteCircuit: string;
  montantTotal: number;
  devise: string;
  gratuit: boolean;
  referenceLegale: string;
  repartitionPrevue: AllocationRule[];
}

export interface PaymentAllocation {
  id: number;
  paiementId: number;
  referenceTransaction: string;
  numeroSuivi?: string | null;
  walletId: number;
  organisationId: number;
  organisationCode: string;
  organisationNom: string;
  libelleQuotePart: string;
  pourcentage: number;
  montantAlloue: number;
  devise: string;
  createdAt: string;
}

export interface Paiement {
  id: number;
  referenceTransaction: string;
  quittanceNumero?: string;
  numeroSuivi?: string | null;
  demarcheCode: string;
  demarcheTitre: string;
  serviceId?: number | null;
  citoyenNomComplet: string;
  montantTotal: number;
  devise: string;
  modePaiement: ModePaiement | string;
  instrumentMasque?: string;
  varianteCircuit?: string;
  statut: StatutPaiement;
  createdAt: string;
  confirmedAt?: string;
  allocations: PaymentAllocation[];
}

export interface DossierFinanceResume {
  numeroSuivi: string;
  dejaPaye: boolean;
  bareme: BaremePaiement;
  paiementConfirme?: Paiement | null;
  historiquePaiements: Paiement[];
}

export interface InitierPaiementRequest {
  numeroSuivi?: string;
  demarcheCode?: string;
  serviceId?: number;
  modePaiement: ModePaiement;
  varianteCircuit?: string;
  numeroInstrument?: string;
  simulerEchec?: boolean;
}

export interface InstitutionWallet {
  id: number;
  organisationId: number;
  organisationCode: string;
  organisationNom: string;
  typeOrganisation: string;
  numeroCompteTresor: string;
  soldeDisponible: number;
  soldeBloque: number;
  totalEncaisse: number;
  totalDecaisse: number;
  devise: string;
  updatedAt: string;
  allocationsRecentes: PaymentAllocation[];
}

export interface WithdrawalRequest {
  id: number;
  referenceDemande: string;
  walletId: number;
  numeroCompteTresor: string;
  organisationId: number;
  organisationCode: string;
  organisationNom: string;
  montant: number;
  devise: string;
  compteBeneficiaire: string;
  motif: string;
  statut: StatutRetrait;
  requestedById: number;
  requestedByNom: string;
  requestedByEmail: string;
  authorizedById?: number;
  authorizedByNom?: string;
  commentaireDecision?: string;
  createdAt: string;
  decidedAt?: string;
  canCurrentUserDecide: boolean;
  fourEyesBlockReason?: string;
}

export interface CreateWithdrawalPayload {
  walletId?: number;
  montant: number;
  compteBeneficiaire: string;
  motif: string;
}

export interface FinanceOverview {
  totalEncaisseGlobal: number;
  totalDisponibleGlobal: number;
  totalBloqueGlobal: number;
  totalDecaisseGlobal: number;
  nombrePaiementsConfirmes: number;
  nombreRetraitsEnAttente: number;
  wallets: InstitutionWallet[];
  retraits: WithdrawalRequest[];
  allocationsRecentes: PaymentAllocation[];
  paiementsRecents: Paiement[];
}

export interface UpdateDemarcheRequest {
  code: string;
  titre: string;
  description?: string;
  delaiIndicatifJours?: number;
  actif?: boolean;
}

// ==============================================================================
// CIVICA IA (CHAPITRE 8 - GEMINI FREE API + REPLI DETERMINISTE + AUDIT)
// ==============================================================================

export interface IaStatusDto {
  geminiConfigure: boolean;
  fournisseurActif: string;
  modelePrincipal: string;
  modeleFallback: string;
  timeoutMs: number;
  regleCardinale: string;
}

export interface PrecheckCompletudeRequest {
  demarcheCode: string;
  varianteCircuit?: string;
  intitulesPieces: string[];
}

export interface CivicaIaMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CivicaIaChatRequest {
  question: string;
  numeroSuivi?: string;
  demarcheCode?: string;
  pageContexte?: string;
  historique?: CivicaIaMessage[];
}

export interface CivicaIaChatResponse {
  reponse: string;
  sourceProvider: 'GEMINI_API' | 'FALLBACK_DETERMINISTE' | string;
  modeleUtilise: string;
  modeDegrade: boolean;
  latenceMs: number;
  avertissement?: string;
  suggestionsRapides: string[];
}

export interface ReformulateRejectionRequest {
  motifTechnique?: string;
  contexte?: string;
}

export interface ReformulateRejectionResponse {
  numeroSuivi: string;
  motifOriginal: string;
  suggestionCourtoise: string;
  sourceProvider: 'GEMINI_API' | 'FALLBACK_DETERMINISTE' | string;
  modeleUtilise: string;
  modeDegrade: boolean;
  latenceMs: number;
  suggestionId?: number;
}

export interface AiSuggestionDto {
  id: number;
  numeroSuivi?: string;
  typeAssistance: string;
  fournisseur: string;
  modele: string;
  suggestionIssuIa: boolean;
  modeDegrade: boolean;
  demandeurNom?: string;
  validateurNom?: string;
  accepteeParAgent?: boolean | null;
  latenceMs?: number;
  createdAt: string;
}
