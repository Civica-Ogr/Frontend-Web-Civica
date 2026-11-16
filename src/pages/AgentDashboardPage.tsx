import React, { useState, useEffect } from 'react';
import { agentApi } from '../api/agent.api';
import { iaApi } from '../api/ia.api';
import { API_BASE_URL } from '../api/client';
import {
  Dossier,
  AuditCompletudeDto,
  PieceJustificative,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { DashboardLayout, SidebarNavItem } from '../components/common/DashboardLayout';
import { TransferDossierPanel } from '../components/dossier/TransferDossierPanel';
import { CivicaIaRichText } from '../components/ia/CivicaIaRichText';
import {
  DossierPaymentCard,
  formatXaf,
} from '../components/finance/DossierPaymentCard';
import {
  FileText,
  Search,
  CheckCircle2,
  XCircle,
  ArrowRightLeft,
  Eye,
  Clock,
  Paperclip,
  History,
  ExternalLink,
  X,
  RefreshCw,
  Inbox,
  Layers,
  ThumbsUp,
  ThumbsDown,
  Cpu,
  MessageSquareText,
} from 'lucide-react';

export const AgentDashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedStatut, setSelectedStatut] = useState<string>('ALL');
  const [selectedPriorite, setSelectedPriorite] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Dossier sélectionné pour instruction
  const [selectedDossier, setSelectedDossier] = useState<Dossier | null>(null);
  const [previewPiece, setPreviewPiece] = useState<PieceJustificative | null>(null);

  // Assistance IA
  const [auditIa, setAuditIa] = useState<AuditCompletudeDto | null>(null);
  const [loadingAudit, setLoadingAudit] = useState<boolean>(false);
  const [loadingSuggestion, setLoadingSuggestion] = useState<boolean>(false);
  const [loadingReformulation, setLoadingReformulation] = useState<boolean>(false);
  const [auditFeedbackVotes, setAuditFeedbackVotes] = useState<Record<number, boolean>>({});

  // Actions formulaires
  const [actionEnCours, setActionEnCours] = useState<string | null>(null);
  const [motifRejet, setMotifRejet] = useState<string>('');
  const [commentaireAction, setCommentaireAction] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchDossiers();
  }, []);

  const fetchDossiers = async () => {
    setLoading(true);
    try {
      const data = await agentApi.getDossiersAInstruire();
      setDossiers(data);
      if (selectedDossier) {
        const refreshed = data.find((d) => d.numeroSuivi === selectedDossier.numeroSuivi);
        if (refreshed) setSelectedDossier(refreshed);
      }
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors du chargement de la file des dossiers.',
      });
    } finally {
      setLoading(false);
    }
  };

  const resolvePieceUrl = (url: string) => {
    if (!url) return '#';
    return url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
  };

  const handleSelectDossier = (d: Dossier) => {
    setSelectedDossier(d);
    setAuditIa(null);
    setMotifRejet(d.motifRejet || '');
    setCommentaireAction('');
    setActionEnCours(null);
    setFeedbackMessage(null);
    setPreviewPiece(null);
  };

  const handlePrendreEnCharge = async () => {
    if (!selectedDossier) return;
    setSubmittingAction(true);
    try {
      const updated = await agentApi.prendreEnCharge(selectedDossier.numeroSuivi);
      setSelectedDossier(updated);
      setFeedbackMessage({
        type: 'success',
        text: 'Dossier pris en charge avec succès (statut : EN VÉRIFICATION).',
      });
      fetchDossiers();
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors de la prise en charge.',
      });
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleValider = async () => {
    if (!selectedDossier) return;
    setSubmittingAction(true);
    try {
      const updated = await agentApi.rendreDecision(selectedDossier.numeroSuivi, {
        statut: 'VALIDE',
        commentaire: commentaireAction || 'Validation des pièces et conformité réglementaire constatée.',
      });
      setSelectedDossier(updated);
      setFeedbackMessage({ type: 'success', text: 'Dossier validé avec succès !' });
      setActionEnCours(null);
      setCommentaireAction('');
      fetchDossiers();
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors de la validation.',
      });
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleRejeter = async () => {
    if (!selectedDossier || !motifRejet.trim()) {
      setFeedbackMessage({ type: 'error', text: 'Le motif de rejet est obligatoire.' });
      return;
    }
    setSubmittingAction(true);
    try {
      const updated = await agentApi.rendreDecision(selectedDossier.numeroSuivi, {
        statut: 'REJETE',
        motifRejet: motifRejet.trim(),
        commentaire: commentaireAction || 'Rejet motivé notifié au citoyen.',
      });
      setSelectedDossier(updated);
      setFeedbackMessage({ type: 'success', text: 'Le dossier a été rejeté et le citoyen notifié.' });
      setActionEnCours(null);
      fetchDossiers();
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors du rejet.',
      });
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleTransfertSuccess = (updated: Dossier) => {
    setSelectedDossier(updated);
    setFeedbackMessage({
      type: 'success',
      text: 'Dossier transféré vers le nouveau service avec succès.',
    });
    setActionEnCours(null);
    fetchDossiers();
  };

  const handleAuditerIa = async () => {
    if (!selectedDossier) return;
    setLoadingAudit(true);
    try {
      const audit = await agentApi.auditerDossierParIa(selectedDossier.numeroSuivi);
      setAuditIa(audit);
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: 'Échec de l’audit IA : ' + (err.response?.data?.message || 'Service indisponible.'),
      });
    } finally {
      setLoadingAudit(false);
    }
  };

  const handleSuggererRejetIa = async () => {
    if (!selectedDossier) return;
    setLoadingSuggestion(true);
    try {
      const res = await agentApi.suggererMotifRejet(selectedDossier.numeroSuivi, motifRejet);
      setMotifRejet(res.suggestionMotif);
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: 'Échec de suggestion IA : ' + (err.response?.data?.message || 'Erreur inconnue.'),
      });
    } finally {
      setLoadingSuggestion(false);
    }
  };

  const filteredDossiers = dossiers.filter((d) => {
    const matchesStatut = selectedStatut === 'ALL' || d.statut === selectedStatut;
    const matchesPriorite = selectedPriorite === 'ALL' || (d.priorite || 'NORMALE') === selectedPriorite;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      d.numeroSuivi.toLowerCase().includes(q) ||
      d.citoyenNomComplet.toLowerCase().includes(q) ||
      d.demarcheTitre.toLowerCase().includes(q) ||
      d.demarcheCode.toLowerCase().includes(q);
    return matchesStatut && matchesPriorite && matchesQuery;
  });

  const countSoumis = dossiers.filter((d) => d.statut === 'SOUMIS').length;
  const countEnVerif = dossiers.filter((d) => d.statut === 'EN_VERIFICATION').length;
  const countTransfere = dossiers.filter((d) => d.statut === 'TRANSFERE').length;
  const countValide = dossiers.filter((d) => d.statut === 'VALIDE').length;
  const countRejete = dossiers.filter((d) => d.statut === 'REJETE').length;

  const handleReformulerRejetIa = async () => {
    if (!selectedDossier) return;
    setLoadingReformulation(true);
    setFeedbackMessage(null);
    try {
      const res = await iaApi.reformulerRejet(selectedDossier.numeroSuivi, {
        motifTechnique: motifRejet.trim() || undefined,
      });
      setMotifRejet(res.suggestionCourtoise);
      setFeedbackMessage({
        type: 'success',
        text: `Motif reformulé avec Civica IA (${res.modeDegrade ? 'Repli déterministe' : res.modeleUtilise}). Vérifiez et adaptez avant validation humaine.`,
      });
    } catch {
      setFeedbackMessage({
        type: 'error',
        text: 'Impossible de reformuler le motif de rejet avec Civica IA.',
      });
    } finally {
      setLoadingReformulation(false);
    }
  };

  const handleAuditFeedback = async (suggestionId: number, accepted: boolean) => {
    try {
      await iaApi.recordFeedback(suggestionId, accepted);
      setAuditFeedbackVotes((prev) => ({ ...prev, [suggestionId]: accepted }));
    } catch {
      setFeedbackMessage({
        type: 'error',
        text: "Impossible d'enregistrer votre retour sur la suggestion IA.",
      });
    }
  };

  const navItems: SidebarNavItem[] = [
    { id: 'ALL', label: 'Tous les dossiers', icon: Layers, badge: dossiers.length },
    { id: 'SOUMIS', label: 'Reçus / En attente', icon: Inbox, badge: countSoumis, badgeVariant: 'amber' },
    {
      id: 'EN_VERIFICATION',
      label: 'En vérification',
      icon: Clock,
      badge: countEnVerif,
      badgeVariant: 'cyan',
    },
    {
      id: 'TRANSFERE',
      label: 'Transférés',
      icon: ArrowRightLeft,
      badge: countTransfere,
      badgeVariant: 'indigo',
    },
    { id: 'VALIDE', label: 'Validés', icon: CheckCircle2, badge: countValide, badgeVariant: 'emerald' },
    { id: 'REJETE', label: 'Rejetés', icon: XCircle, badge: countRejete, badgeVariant: 'rose' },
  ];

  const canTakeCharge =
    selectedDossier && (selectedDossier.statut === 'SOUMIS' || selectedDossier.statut === 'TRANSFERE');
  const canValidate = selectedDossier && selectedDossier.statut === 'EN_VERIFICATION';
  const canRejectOrTransfer =
    selectedDossier &&
    (selectedDossier.statut === 'SOUMIS' ||
      selectedDossier.statut === 'TRANSFERE' ||
      selectedDossier.statut === 'EN_VERIFICATION');

  const subtitleText = user?.serviceNom
    ? `Service : ${user.serviceNom}${user.organisationNom ? ` (${user.organisationNom})` : ''} · ${user.prenom} ${user.nom}`
    : user?.organisationNom
    ? `Organisation : ${user.organisationNom} (Tous les services) · ${user.prenom} ${user.nom}`
    : `Supervision · ${user?.prenom} ${user?.nom}`;

  return (
    <DashboardLayout
      title="File d'Attente & Instruction Administrative"
      subtitle={subtitleText}
      badgeLabel={
        user?.role === 'ROLE_RESPONSABLE'
          ? 'Instruction & Supervision Organisation'
          : user?.role === 'ROLE_SOUS_RESPONSABLE'
          ? 'Poste Sous-Responsable & Instruction'
          : "Poste d'Instruction Agent"
      }
      navItems={navItems}
      activeNavId={selectedStatut}
      onSelectNav={(id) => setSelectedStatut(id)}
      headerActions={
        <button
          onClick={fetchDossiers}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm border border-white/10 transition-colors flex items-center gap-2"
        >
          <RefreshCw size={14} /> Rafraîchir la file
        </button>
      }
    >
      {/* Zone Principale : File d'attente à gauche, Poste d'instruction à droite */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Colonne Gauche : File d'attente & Recherche (5 colonnes) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText size={16} className="text-blue-900" />
                {navItems.find((n) => n.id === selectedStatut)?.label} ({filteredDossiers.length})
              </h2>
            </div>

            {/* Barre de recherche & Priorité */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="N° suivi, citoyen, démarche..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
                />
              </div>
              <select
                value={selectedPriorite}
                onChange={(e) => setSelectedPriorite(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-medium"
                aria-label="Filtrer par priorité"
              >
                <option value="ALL">Toutes priorités</option>
                <option value="NORMALE">Normale</option>
                <option value="HAUTE">Haute</option>
                <option value="URGENTE">Urgente</option>
              </select>
            </div>
          </div>

          {/* Liste des dossiers */}
          <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
            {loading ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
                <div className="w-8 h-8 mx-auto border-4 border-blue-900 border-t-transparent rounded-full animate-spin mb-2"></div>
                Chargement de la file d'attente...
              </div>
            ) : filteredDossiers.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 space-y-2">
                <Clock size={32} className="mx-auto text-slate-300" />
                <p className="text-sm font-semibold">Aucun dossier dans cette file</p>
                <p className="text-xs text-slate-400">
                  Sélectionnez une autre file dans le menu latéral ou ajustez votre recherche.
                </p>
              </div>
            ) : (
              filteredDossiers.map((d) => {
                const isSelected = selectedDossier?.numeroSuivi === d.numeroSuivi;
                return (
                  <div
                    key={d.numeroSuivi}
                    onClick={() => handleSelectDossier(d)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-900 shadow-md ring-1 ring-blue-900'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-950">{d.numeroSuivi}</span>
                          {d.priorite && d.priorite !== 'NORMALE' && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-amber-100 text-amber-800">
                              {d.priorite}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{d.demarcheTitre}</h3>
                        <p className="text-xs text-slate-500">
                          Usager : <span className="font-medium text-slate-700">{d.citoyenNomComplet}</span>
                        </p>
                        {user?.role === 'ROLE_RESPONSABLE' && d.serviceCourantNom && (
                          <p className="text-[11px] font-semibold text-indigo-700 line-clamp-1">
                            Service : {d.serviceCourantNom}
                          </p>
                        )}
                      </div>
                      <StatusBadge statut={d.statut} size="sm" />
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Paperclip size={12} /> {d.pieces?.length || 0} pièces
                      </span>
                      <div className="flex items-center gap-2">
                        {d.paye && d.paiementConfirme && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                            <CheckCircle2 size={10} /> Payé · {formatXaf(d.paiementConfirme.montantTotal)}
                          </span>
                        )}
                        <span>{new Date(d.createdAt).toLocaleDateString('fr-FR')}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Colonne Droite : Poste d'Instruction Détaillé (7 colonnes) */}
        <div className="lg:col-span-7">
          {selectedDossier ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              {feedbackMessage && (
                <div
                  className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between ${
                    feedbackMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  <span>{feedbackMessage.text}</span>
                  <button
                    onClick={() => setFeedbackMessage(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* En-tête Dossier */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-black text-blue-900 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                      {selectedDossier.numeroSuivi}
                    </span>
                    <StatusBadge statut={selectedDossier.statut} />
                    {selectedDossier.priorite && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        Priorité {selectedDossier.priorite}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 mt-2">{selectedDossier.demarcheTitre}</h2>
                  {selectedDossier.serviceCourantNom && (
                    <p className="text-xs text-slate-500 mt-1">
                      Service détenteur :{' '}
                      <span className="font-semibold text-slate-700">{selectedDossier.serviceCourantNom}</span>
                    </p>
                  )}
                </div>

                {canTakeCharge && (
                  <button
                    onClick={handlePrendreEnCharge}
                    disabled={submittingAction}
                    className="px-4 py-2.5 bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md hover:shadow transition-all flex items-center gap-2 shrink-0"
                  >
                    <Eye size={16} />
                    Prendre en charge l'instruction
                  </button>
                )}
              </div>

              {/* Coordonnées Citoyen */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Demandeur :</span>
                  <span className="font-bold text-slate-800">{selectedDossier.citoyenNomComplet}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Email de contact :</span>
                  <span className="font-semibold text-slate-800">{selectedDossier.citoyenEmail}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Téléphone :</span>
                  <span className="font-semibold text-slate-800">
                    {selectedDossier.citoyenTelephone || 'Non renseigné'}
                  </span>
                </div>
              </div>

              {/* Informations de Paiement & Quittance */}
              <DossierPaymentCard
                paiement={selectedDossier.paiementConfirme}
                showEmptyState
                compact
                emptyMessage="Aucun paiement confirmé rattaché à ce dossier (démarche exonérée ou en attente de règlement)."
              />

              {/* Module d'Assistance IA */}
              <div className="p-5 bg-gradient-to-br from-indigo-50/70 to-blue-50/70 border border-indigo-200/60 rounded-2xl space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-indigo-950 font-bold text-sm">
                    <img
                      src="/civica-logo-mark.svg"
                      alt="Civica IA"
                      className="w-6 h-6 rounded-md bg-white p-0.5 border border-indigo-200 object-contain"
                    />
                    <span>Assistance Intelligente d'Instruction (CIVICA IA)</span>
                  </div>
                  <button
                    onClick={handleAuditerIa}
                    disabled={loadingAudit}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                  >
                    <Cpu size={14} />
                    {loadingAudit ? 'Analyse en cours...' : 'Auditer la complétude'}
                  </button>
                </div>

                {auditIa && (
                  <div className="space-y-3 pt-2 border-t border-indigo-200/50">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs font-semibold text-slate-700">Score de complétude :</span>
                      <div className="flex items-center gap-2 flex-wrap">
                        {auditIa.sourceProvider && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              auditIa.modeDegrade
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-indigo-100 text-indigo-800'
                            }`}
                          >
                            {auditIa.modeDegrade ? 'Repli local' : `Gemini · ${auditIa.modeleUtilise || 'gemini-3.5-flash-lite'}`}
                            {typeof auditIa.latenceMs === 'number' ? ` · ${auditIa.latenceMs} ms` : ''}
                          </span>
                        )}
                        <span
                          className={`text-sm font-black px-2.5 py-0.5 rounded-full ${
                          auditIa.scoreCompletude >= 80
                            ? 'bg-emerald-100 text-emerald-800'
                            : auditIa.scoreCompletude >= 50
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                        >
                          {auditIa.scoreCompletude} % · Avis {auditIa.avisIa}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white/90 p-3 rounded-xl border border-indigo-100">
                      <CivicaIaRichText text={auditIa.syntheseAnalyse} compact />
                    </div>

                    {auditIa.piecesDetectees && auditIa.piecesDetectees.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-emerald-700 uppercase">Pièces Détectées :</span>
                        <ul className="list-disc list-inside text-xs text-emerald-700 space-y-0.5">
                          {auditIa.piecesDetectees.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {auditIa.piecesManquantes && auditIa.piecesManquantes.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-rose-700 uppercase">
                          Pièces Manquantes Détectées :
                        </span>
                        <ul className="list-disc list-inside text-xs text-rose-600 space-y-0.5">
                          {auditIa.piecesManquantes.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {auditIa.recommandations && auditIa.recommandations.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-indigo-800 uppercase">
                          Recommandations pour l'instructeur :
                        </span>
                        <ul className="list-disc list-inside text-xs text-slate-700 space-y-0.5">
                          {auditIa.recommandations.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {auditIa.suggestionId && (
                      <div className="pt-2 border-t border-indigo-100 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] text-slate-500">
                          Avis consultatif — cet audit vous a-t-il aidé ?
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleAuditFeedback(auditIa.suggestionId!, true)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                              auditFeedbackVotes[auditIa.suggestionId] === true
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50'
                            }`}
                          >
                            <ThumbsUp size={11} /> Utile
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleAuditFeedback(auditIa.suggestionId!, false)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                              auditFeedbackVotes[auditIa.suggestionId] === false
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50'
                            }`}
                          >
                            <ThumbsDown size={11} /> Écartée
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Pièces Justificatives */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Paperclip size={16} className="text-blue-900" />
                  Pièces Justificatives Déposées ({selectedDossier.pieces?.length || 0})
                </h3>

                {selectedDossier.pieces && selectedDossier.pieces.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedDossier.pieces.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="overflow-hidden">
                          <span className="font-semibold text-slate-800 block truncate" title={p.intitule}>
                            {p.intitule}
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            {(p.tailleOctets / 1024).toFixed(1)} Ko · {p.typeMime}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewPiece(p)}
                            className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-blue-900 hover:bg-blue-50 font-semibold text-[11px] flex items-center gap-1"
                          >
                            <Eye size={12} /> Aperçu
                          </button>
                          <a
                            href={resolvePieceUrl(p.urlTelechargement)}
                            target="_blank"
                            rel="noreferrer"
                            title="Ouvrir dans un nouvel onglet"
                            className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-blue-900 hover:bg-blue-50"
                          >
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Aucune pièce justificative jointe à ce dossier.</p>
                )}
              </div>

              {/* Boutons d'Action Réglementaire */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-sm font-bold text-slate-900">Décision & Actions Administratives</h3>
                  {canTakeCharge && (
                    <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full font-medium">
                      Prenez en charge le dossier avant de pouvoir le valider
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => setActionEnCours('VALIDER')}
                    disabled={!canValidate}
                    title={!canValidate ? 'Le dossier doit être EN_VERIFICATION pour être validé' : undefined}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <CheckCircle2 size={16} />
                    Valider le dossier
                  </button>

                  <button
                    onClick={() => setActionEnCours('REJETER')}
                    disabled={!canRejectOrTransfer}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <XCircle size={16} />
                    Rejeter (avec motif)
                  </button>

                  <button
                    onClick={() => setActionEnCours('TRANSFERER')}
                    disabled={!canRejectOrTransfer}
                    className="px-4 py-2 bg-blue-900 hover:bg-blue-800 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <ArrowRightLeft size={16} />
                    Transférer vers un autre service
                  </button>
                </div>

                {actionEnCours === 'VALIDER' && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
                    <span className="text-xs font-bold text-emerald-900 block">
                      Confirmation de validation formelle :
                    </span>
                    <input
                      type="text"
                      placeholder="Observation / mention de conformité (optionnelle)..."
                      value={commentaireAction}
                      onChange={(e) => setCommentaireAction(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-emerald-300 bg-white"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setActionEnCours(null)}
                        className="px-3 py-1.5 text-xs text-slate-600 font-semibold"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={handleValider}
                        disabled={submittingAction}
                        className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow"
                      >
                        Confirmer la validation
                      </button>
                    </div>
                  </div>
                )}

                {actionEnCours === 'REJETER' && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-bold text-rose-900">
                        Motif légal de rejet (obligatoire) :
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={handleSuggererRejetIa}
                          disabled={loadingSuggestion || loadingReformulation}
                          className="text-[11px] text-indigo-700 hover:text-indigo-900 font-semibold flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-indigo-200"
                        >
                          <Cpu size={12} />
                          {loadingSuggestion ? 'Génération IA...' : 'Suggestion automatique IA'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleReformulerRejetIa()}
                          disabled={loadingReformulation || loadingSuggestion}
                          title="Reformule pédagogiquement le motif saisi ou détecté pour l'usager (Chapitre 8 §B)"
                          className="text-[11px] text-emerald-800 hover:text-emerald-950 font-semibold flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-emerald-200"
                        >
                          <MessageSquareText size={12} />
                          {loadingReformulation ? 'Reformulation...' : 'Reformuler courtoisement (IA)'}
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Expliquez clairement les motifs de rejet ou les pièces non conformes..."
                      value={motifRejet}
                      onChange={(e) => setMotifRejet(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-rose-300 bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setActionEnCours(null)}
                        className="px-3 py-1.5 text-xs text-slate-600 font-semibold"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={handleRejeter}
                        disabled={submittingAction}
                        className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow"
                      >
                        Confirmer le rejet
                      </button>
                    </div>
                  </div>
                )}

                {actionEnCours === 'TRANSFERER' && (
                  <TransferDossierPanel
                    numeroSuivi={selectedDossier.numeroSuivi}
                    excludeServiceId={selectedDossier.serviceCourantId ?? user?.serviceId}
                    currentServiceNom={selectedDossier.serviceCourantNom}
                    onSuccess={handleTransfertSuccess}
                    onCancel={() => setActionEnCours(null)}
                  />
                )}
              </div>

              {/* Historique immuable du dossier */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <History size={16} className="text-blue-900" />
                  Traçabilité & Journal des Événements
                </h3>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedDossier.historiques && selectedDossier.historiques.length > 0 ? (
                    selectedDossier.historiques.map((h) => (
                      <div
                        key={h.id}
                        className="text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between"
                      >
                        <div className="space-y-0.5">
                          <span className="font-semibold text-slate-800 block">{h.actionEffectuee}</span>
                          {h.commentaire && (
                            <span className="text-slate-600 italic block">« {h.commentaire} »</span>
                          )}
                          <span className="text-[10px] text-slate-400">
                            Par : {h.agentNom || 'Système'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                          {new Date(h.timestamp).toLocaleString('fr-FR')}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">Aucun événement archivé.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-white rounded-2xl border border-dashed border-slate-300 text-center space-y-3 text-slate-400">
              <FileText size={48} className="text-slate-300" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-700">Aucun dossier sélectionné</h3>
                <p className="text-xs text-slate-400 max-w-sm">
                  Sélectionnez un dossier dans la file d'attente à gauche pour consulter les pièces, lancer l'audit IA et statuer.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Prévisualiseur PDF / Image */}
      {previewPiece && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{previewPiece.intitule}</h3>
                <p className="text-[11px] text-slate-500">
                  {previewPiece.typeMime} · {(previewPiece.tailleOctets / 1024).toFixed(1)} Ko
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={resolvePieceUrl(previewPiece.urlTelechargement)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-blue-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                >
                  <ExternalLink size={14} /> Ouvrir / Télécharger
                </a>
                <button
                  onClick={() => setPreviewPiece(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 p-4 overflow-auto flex items-center justify-center min-h-[450px]">
              {previewPiece.typeMime?.startsWith('image/') ? (
                <img
                  src={resolvePieceUrl(previewPiece.urlTelechargement)}
                  alt={previewPiece.intitule}
                  className="max-w-full max-h-[70vh] object-contain rounded-lg shadow"
                />
              ) : previewPiece.typeMime === 'application/pdf' ? (
                <iframe
                  src={resolvePieceUrl(previewPiece.urlTelechargement)}
                  title={previewPiece.intitule}
                  className="w-full h-[70vh] rounded-lg border border-slate-300 bg-white"
                />
              ) : (
                <div className="text-center space-y-3 p-8 bg-white rounded-xl border border-slate-200">
                  <FileText size={40} className="mx-auto text-slate-400" />
                  <p className="text-sm font-semibold text-slate-700">
                    Aperçu direct non supporté pour ce type de fichier ({previewPiece.typeMime}).
                  </p>
                  <a
                    href={resolvePieceUrl(previewPiece.urlTelechargement)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-900 text-white rounded-xl text-xs font-bold"
                  >
                    <ExternalLink size={14} /> Télécharger le document
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
