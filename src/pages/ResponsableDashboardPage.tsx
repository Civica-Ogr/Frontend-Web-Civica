import React, { useState, useEffect } from 'react';
import { responsableApi } from '../api/responsable.api';
import { agentApi } from '../api/agent.api';
import {
  DashboardResponsableDto,
  Dossier,
  ServiceAdministratif,
  UtilisateurAdminDto,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { getRoleBadgeLabel } from '../utils/roles';
import { StatusBadge } from '../components/common/StatusBadge';
import { DashboardLayout, SidebarNavItem } from '../components/common/DashboardLayout';
import { TreasuryFourEyesPanel } from '../components/finance/TreasuryFourEyesPanel';
import { DossierPaymentCard, formatXaf } from '../components/finance/DossierPaymentCard';
import { PaymentMethodIcon } from '../components/finance/PaymentMethodIcon';
import { TransferDossierPanel } from '../components/dossier/TransferDossierPanel';
import {
  BarChart3,
  Users,
  AlertTriangle,
  Clock,
  TrendingUp,
  CheckCircle2,
  FileText,
  UserCheck,
  ShieldCheck,
  RotateCcw,
  Search,
  FolderOpen,
  PieChart,
  Wallet,
  ArrowRightLeft,
  Building2,
  PlusCircle,
  Edit3,
  Power,
  Eye,
  X,
  Paperclip,
  History,
} from 'lucide-react';

import { CivicaLogoIcon } from '../components/ia/CivicaLogoIcon';
import { AiAuditHistoryPanel } from '../components/ia/AiAuditHistoryPanel';

type ResponsableTab = 'OVERVIEW' | 'SOUFFRANCE' | 'DOSSIERS' | 'AGENTS' | 'FINANCE' | 'IA';

export const ResponsableDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const isOrgResponsable = user?.role === 'ROLE_RESPONSABLE';

  const [activeTab, setActiveTab] = useState<ResponsableTab>('OVERVIEW');
  const [dashboard, setDashboard] = useState<DashboardResponsableDto | null>(null);
  const [serviceDossiers, setServiceDossiers] = useState<Dossier[]>([]);
  const [orgServices, setOrgServices] = useState<ServiceAdministratif[]>([]);
  const [equipe, setEquipe] = useState<UtilisateurAdminDto[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal / Action de réassignation
  const [dossierAReassigner, setDossierAReassigner] = useState<Dossier | null>(null);
  const [agentCibleId, setAgentCibleId] = useState<number | null>(null);
  const [noteReassignation, setNoteReassignation] = useState<string>('');

  // Modal / Action de validation hiérarchique
  const [dossierAValider, setDossierAValider] = useState<Dossier | null>(null);
  const [decisionHierarchiqueStatut, setDecisionHierarchiqueStatut] = useState<'VALIDE' | 'REJETE'>('VALIDE');
  const [motifHierarchique, setMotifHierarchique] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Modal / Action de transfert inter-services
  const [dossierATransferer, setDossierATransferer] = useState<Dossier | null>(null);
  const [selectedDossierDetail, setSelectedDossierDetail] = useState<Dossier | null>(null);

  // Modals gestion d'équipe de l'organisation (ROLE_RESPONSABLE uniquement)
  const [showCreateMemberModal, setShowCreateMemberModal] = useState<boolean>(false);
  const [memberModalError, setMemberModalError] = useState<string | null>(null);
  const [newMember, setNewMember] = useState<{
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    motDePasse: string;
    role: 'ROLE_AGENT' | 'ROLE_SOUS_RESPONSABLE';
    serviceId?: number;
  }>({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    motDePasse: '',
    role: 'ROLE_AGENT',
  });
  const [editingMember, setEditingMember] = useState<UtilisateurAdminDto | null>(null);
  const [editMemberRole, setEditMemberRole] = useState<'ROLE_AGENT' | 'ROLE_SOUS_RESPONSABLE'>('ROLE_AGENT');
  const [editMemberServiceId, setEditMemberServiceId] = useState<number>(0);

  useEffect(() => {
    fetchDashboard(selectedServiceId);
  }, [selectedServiceId, isOrgResponsable]);

  const fetchDashboard = async (serviceIdFilter: number | undefined = selectedServiceId) => {
    setLoading(true);
    const [dashRes, dossiersRes, servicesRes, equipeRes] = await Promise.allSettled([
      responsableApi.getDashboard(serviceIdFilter),
      agentApi.getDossiersAInstruire(undefined, serviceIdFilter),
      responsableApi.getServices(),
      isOrgResponsable ? responsableApi.getEquipe() : Promise.resolve([] as UtilisateurAdminDto[]),
    ]);

    if (dashRes.status === 'fulfilled') setDashboard(dashRes.value);
    if (dossiersRes.status === 'fulfilled') setServiceDossiers(dossiersRes.value);
    if (servicesRes.status === 'fulfilled') setOrgServices(servicesRes.value);
    if (equipeRes.status === 'fulfilled') setEquipe(equipeRes.value);

    const failures: string[] = [];
    const describeErr = (label: string, reason: any) => {
      const status = reason?.response?.status;
      const msg = reason?.response?.data?.message || reason?.message || 'Erreur réseau';
      failures.push(`${label}${status ? ` (HTTP ${status})` : ''} : ${msg}`);
    };

    if (dashRes.status === 'rejected') describeErr('KPIs', dashRes.reason);
    if (dossiersRes.status === 'rejected') describeErr('Dossiers', dossiersRes.reason);
    if (servicesRes.status === 'rejected') describeErr('Services', servicesRes.reason);
    if (equipeRes.status === 'rejected') describeErr('Équipe', equipeRes.reason);

    if (failures.length > 0) {
      setFeedback({
        type: 'error',
        text: failures.join(' · '),
      });
    }
    setLoading(false);
  };

  const handleReassigner = async () => {
    if (!dossierAReassigner || !agentCibleId) return;
    setSubmitting(true);
    try {
      await responsableApi.reassignerDossier(dossierAReassigner.numeroSuivi, {
        agentId: agentCibleId,
        noteResponsable: noteReassignation,
      });
      setFeedback({
        type: 'success',
        text: `Le dossier ${dossierAReassigner.numeroSuivi} a été réassigné avec succès.`,
      });
      setDossierAReassigner(null);
      setAgentCibleId(null);
      setNoteReassignation('');
      fetchDashboard();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors de la réassignation.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecisionHierarchique = async () => {
    if (!dossierAValider) return;
    if (decisionHierarchiqueStatut === 'REJETE' && !motifHierarchique.trim()) {
      setFeedback({ type: 'error', text: 'Le motif de rejet hiérarchique est requis.' });
      return;
    }

    setSubmitting(true);
    try {
      await responsableApi.validerHierarchique(dossierAValider.numeroSuivi, {
        statut: decisionHierarchiqueStatut,
        motifRejet: decisionHierarchiqueStatut === 'REJETE' ? motifHierarchique.trim() : undefined,
        commentaire: 'Validation hiérarchique effectuée par le Responsable de Service.',
      });
      setFeedback({
        type: 'success',
        text: `Décision hiérarchique enregistrée pour le dossier ${dossierAValider.numeroSuivi}.`,
      });
      setDossierAValider(null);
      setMotifHierarchique('');
      fetchDashboard();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors de la décision hiérarchique.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateMemberModal = (preselectedServiceId?: number) => {
    setMemberModalError(null);
    setNewMember({
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      motDePasse: '',
      role: 'ROLE_AGENT',
      serviceId: preselectedServiceId || orgServices[0]?.id,
    });
    setShowCreateMemberModal(true);
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemberModalError(null);
    if (!newMember.serviceId) {
      setMemberModalError('Veuillez sélectionner un service de votre organisation.');
      return;
    }
    setSubmitting(true);
    try {
      await responsableApi.createMembreEquipe({
        ...newMember,
        serviceId: Number(newMember.serviceId),
      });
      setShowCreateMemberModal(false);
      setFeedback({
        type: 'success',
        text: `${newMember.prenom} ${newMember.nom} ajouté(e) à l'équipe avec succès.`,
      });
      fetchDashboard();
    } catch (err: any) {
      setMemberModalError(err.response?.data?.message || "Erreur lors de l'ajout du membre.");
    } finally {
      setSubmitting(false);
    }
  };

  const openEditMemberModal = (member: UtilisateurAdminDto) => {
    setMemberModalError(null);
    setEditingMember(member);
    setEditMemberRole(member.role === 'ROLE_SOUS_RESPONSABLE' ? 'ROLE_SOUS_RESPONSABLE' : 'ROLE_AGENT');
    setEditMemberServiceId(member.serviceId || orgServices[0]?.id || 0);
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setMemberModalError(null);
    if (!editMemberServiceId) {
      setMemberModalError('Veuillez sélectionner un service cible.');
      return;
    }
    setSubmitting(true);
    try {
      const updated = await responsableApi.updateMembreEquipe(editingMember.id, {
        role: editMemberRole,
        serviceId: editMemberServiceId,
      });
      setEditingMember(null);
      setFeedback({
        type: 'success',
        text: `Affectation de ${updated.prenom} ${updated.nom} mise à jour.`,
      });
      fetchDashboard();
    } catch (err: any) {
      setMemberModalError(err.response?.data?.message || 'Erreur lors de la mise à jour.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleMemberActif = async (memberId: number) => {
    try {
      const updated = await responsableApi.toggleMembreEquipeActif(memberId);
      setFeedback({
        type: 'success',
        text: `Compte de ${updated.prenom} ${updated.nom} ${updated.actif ? 'activé' : 'désactivé'}.`,
      });
      fetchDashboard();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors de la modification du statut.',
      });
    }
  };

  const filteredServiceDossiers = serviceDossiers.filter((d) => {
    const matchesStatut = statusFilter === 'ALL' || d.statut === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesQ =
      !q ||
      d.numeroSuivi.toLowerCase().includes(q) ||
      d.citoyenNomComplet.toLowerCase().includes(q) ||
      d.demarcheTitre.toLowerCase().includes(q) ||
      (d.serviceCourantNom && d.serviceCourantNom.toLowerCase().includes(q));
    return matchesStatut && matchesQ;
  });

  const canActOnDossier = (d: Dossier) =>
    d.statut === 'SOUMIS' || d.statut === 'EN_VERIFICATION' || d.statut === 'TRANSFERE';

  const nbRetards = dashboard?.dossiersEnSouffrance?.length || 0;

  const navItems: SidebarNavItem[] = [
    { id: 'OVERVIEW', label: "Vue d'ensemble & KPIs", icon: PieChart },
    {
      id: 'SOUFFRANCE',
      label: 'Dossiers en Souffrance',
      icon: AlertTriangle,
      badge: nbRetards,
      badgeVariant: nbRetards > 0 ? 'rose' : 'emerald',
    },
    {
      id: 'DOSSIERS',
      label: 'Tous les Dossiers',
      icon: FolderOpen,
      badge: serviceDossiers.length,
    },
    {
      id: 'AGENTS',
      label: isOrgResponsable ? 'Services & Équipes' : 'Effectifs & Agents',
      icon: Users,
      badge: dashboard?.agentsCharge?.length || 0,
      badgeVariant: 'indigo',
    },
    ...(isOrgResponsable
      ? [
          {
            id: 'FINANCE',
            label: 'Portefeuille & Retraits',
            icon: Wallet,
            badgeVariant: 'emerald' as const,
          },
        ]
      : []),
    {
      id: 'IA',
      label: 'Civica IA & Audit',
      icon: CivicaLogoIcon,
      badgeVariant: 'indigo',
    },
  ];

  const renderDossierCard = (d: Dossier, highlightAlert = false) => (
    <div
      key={d.numeroSuivi}
      className={`p-4 rounded-xl border space-y-3 transition-colors ${
        highlightAlert
          ? 'border-rose-200/80 bg-rose-50/30'
          : 'border-slate-200 hover:border-blue-900/40 bg-slate-50/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono text-xs font-black text-blue-900">{d.numeroSuivi}</span>
          <h4 className="text-sm font-bold text-slate-800">{d.demarcheTitre}</h4>
          <p className="text-xs text-slate-500">Usager : {d.citoyenNomComplet}</p>
          {isOrgResponsable && d.serviceCourantNom && (
            <p className="text-[11px] font-semibold text-indigo-700 mt-0.5">
              Service : {d.serviceCourantNom}
            </p>
          )}
        </div>
        <StatusBadge statut={d.statut} size="sm" />
      </div>

      {d.paye && d.paiementConfirme && (
        <div className="p-2.5 rounded-lg bg-emerald-50/90 border border-emerald-200 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <PaymentMethodIcon
              mode={d.paiementConfirme.modePaiement}
              size={18}
              className="shrink-0"
            />
            <span className="font-bold text-emerald-900 truncate">
              Payé · {formatXaf(d.paiementConfirme.montantTotal)}
            </span>
          </div>
          <span className="font-mono text-[10px] text-emerald-700 shrink-0 truncate max-w-[140px]">
            {d.paiementConfirme.quittanceNumero || d.paiementConfirme.referenceTransaction}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/60 text-xs flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-400">
            Déposé le : {new Date(d.createdAt).toLocaleDateString('fr-FR')}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDossierDetail(d)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-900/40 text-blue-900 font-semibold transition-colors"
          >
            <Eye size={12} />
            <span>Détails &amp; Paiement</span>
          </button>
        </div>
        {canActOnDossier(d) && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setDossierATransferer(d)}
              className="px-2.5 py-1 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg text-blue-900 font-semibold text-[11px] flex items-center gap-1 shadow-2xs"
            >
              <ArrowRightLeft size={12} /> Transférer
            </button>
            <button
              onClick={() => {
                setAgentCibleId(null);
                setDossierAReassigner(d);
              }}
              className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-slate-700 font-semibold text-[11px] flex items-center gap-1 shadow-2xs"
            >
              <UserCheck size={12} /> Réassigner
            </button>
            <button
              onClick={() => {
                setDossierAValider(d);
                setDecisionHierarchiqueStatut('VALIDE');
              }}
              className="px-2.5 py-1 bg-blue-900 hover:bg-blue-800 text-white rounded-lg font-semibold text-[11px] flex items-center gap-1 shadow-2xs"
            >
              <ShieldCheck size={12} /> Statuer
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const reassignCandidates = dossierAReassigner
    ? (dashboard?.agentsCharge || []).filter(
        (ag) =>
          ag.actif &&
          (!dossierAReassigner.serviceCourantId ||
            !ag.serviceId ||
            ag.serviceId === dossierAReassigner.serviceCourantId)
      )
    : [];

  return (
    <DashboardLayout
      title={
        isOrgResponsable
          ? "Tableau de Bord du Responsable d'Organisation"
          : 'Tableau de Bord du Sous-Responsable'
      }
      subtitle={
        isOrgResponsable
          ? `Organisation : ${dashboard?.nomOrganisation || user?.organisationNom || '...'} · Périmètre : ${dashboard?.nomService || '...'}`
          : `Service : ${dashboard?.nomService || user?.serviceNom || '...'} · Organisation : ${dashboard?.nomOrganisation || '...'}`
      }
      badgeLabel={isOrgResponsable ? 'Pilotage Organisation & Services' : 'Supervision de Service'}
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={(id) => setActiveTab(id as ResponsableTab)}
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          {isOrgResponsable && orgServices.length > 0 && (
            <select
              value={selectedServiceId || ''}
              onChange={(e) => setSelectedServiceId(e.target.value ? Number(e.target.value) : undefined)}
              aria-label="Filtrer par service"
              className="px-3 py-2 rounded-xl bg-white/15 text-white border border-white/25 text-xs font-semibold focus:outline-none [&>option]:text-slate-900"
            >
              <option value="">Tous les services ({orgServices.length})</option>
              {orgServices.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.nom}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => fetchDashboard(selectedServiceId)}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm border border-white/10 transition-colors flex items-center gap-2"
          >
            <RotateCcw size={14} /> Rafraîchir les métriques
          </button>
        </div>
      }
    >
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600">
            ✕
          </button>
        </div>
      )}

      {loading && !dashboard ? (
        <div className="min-h-[45vh] flex flex-col items-center justify-center space-y-3 bg-white rounded-2xl border border-slate-200">
          <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-500 font-medium">Chargement des indicateurs de supervision...</p>
        </div>
      ) : (
        <>
          {/* 1. VUE D'ENSEMBLE & KPIs */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              {/* Cartes d'Indicateurs Clés (KPIs) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase tracking-wider">Volume Total Service</span>
                    <FileText size={18} className="text-blue-900" />
                  </div>
                  <div className="text-3xl font-black text-slate-900">{dashboard?.totalDossiers || 0}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                    <span>
                      <span className="text-blue-900 font-bold">{dashboard?.dossiersEnCours || 0}</span> en cours
                    </span>
                    ·
                    <span>
                      <span className="text-amber-600 font-bold">{dashboard?.dossiersEnAttente || 0}</span> en attente
                    </span>
                    ·
                    <span>
                      <span className="text-indigo-600 font-bold">{dashboard?.dossiersTransferes || 0}</span> transférés
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase tracking-wider">Taux de Validation</span>
                    <TrendingUp size={18} className="text-emerald-600" />
                  </div>
                  <div className="text-3xl font-black text-emerald-600">
                    {(dashboard?.tauxValidation || 0).toFixed(1)} %
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="text-emerald-700 font-bold">{dashboard?.dossiersValides || 0}</span> validés ·{' '}
                    <span className="text-rose-600 font-bold">{dashboard?.dossiersRejetes || 0}</span> rejetés (
                    {(dashboard?.tauxRejet || 0).toFixed(1)}%)
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase tracking-wider">Délai Moyen</span>
                    <Clock size={18} className="text-indigo-600" />
                  </div>
                  <div className="text-3xl font-black text-indigo-900">
                    {(dashboard?.delaiMoyenJours || 0).toFixed(1)}{' '}
                    <span className="text-base font-normal text-slate-500">jours</span>
                  </div>
                  <div className="text-xs text-slate-500">Délai cible légal : ≤ 7 jours</div>
                </div>

                <div
                  className={`rounded-2xl border p-5 shadow-sm space-y-2 ${
                    (dashboard?.nombreDossiersEnRetard || 0) > 0
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                      En Souffrance
                    </span>
                    <AlertTriangle size={18} className="text-rose-600" />
                  </div>
                  <div className="text-3xl font-black text-rose-600">
                    {dashboard?.nombreDossiersEnRetard || 0}
                  </div>
                  <div className="text-xs text-rose-700">Dossiers dépassant le délai légal</div>
                </div>
              </div>

              {/* Synthèse Répartition & Alertes rapides */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BarChart3 size={18} className="text-blue-900" />
                    Répartition des Dossiers par Procédure
                  </h2>

                  {dashboard?.repartitionParDemarche && Object.keys(dashboard.repartitionParDemarche).length > 0 ? (
                    <div className="space-y-3">
                      {Object.entries(dashboard.repartitionParDemarche).map(([titre, count]) => (
                        <div key={titre} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-700">{titre}</span>
                            <span className="text-blue-900 font-black">{count} dossiers</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-blue-900 h-full rounded-full transition-all"
                              style={{
                                width: `${Math.min(
                                  100,
                                  dashboard.totalDossiers > 0 ? (count / dashboard.totalDossiers) * 100 : 0
                                )}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">Aucune donnée de répartition disponible.</p>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <AlertTriangle size={18} className="text-amber-500" />
                      Alertes Récentes ({nbRetards})
                    </h2>
                    {nbRetards > 0 && (
                      <button
                        onClick={() => setActiveTab('SOUFFRANCE')}
                        className="text-xs font-bold text-blue-900 hover:underline"
                      >
                        Tout gérer →
                      </button>
                    )}
                  </div>

                  {dashboard?.dossiersEnSouffrance && dashboard.dossiersEnSouffrance.length > 0 ? (
                    <div className="space-y-3">
                      {dashboard.dossiersEnSouffrance.slice(0, 3).map((d) => renderDossierCard(d, true))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-400 space-y-2">
                      <CheckCircle2 size={32} className="mx-auto text-emerald-500" />
                      <p className="text-sm font-semibold text-slate-700">Aucun dossier en souffrance</p>
                      <p className="text-xs">Tous les dossiers du service respectent les délais légaux.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. DOSSIERS EN SOUFFRANCE */}
          {activeTab === 'SOUFFRANCE' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle size={18} className="text-rose-600" />
                Dossiers en Souffrance ({nbRetards})
              </h2>

              {dashboard?.dossiersEnSouffrance && dashboard.dossiersEnSouffrance.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dashboard.dossiersEnSouffrance.map((d) => renderDossierCard(d, true))}
                </div>
              ) : (
                <div className="p-10 text-center text-slate-400 space-y-2">
                  <CheckCircle2 size={36} className="mx-auto text-emerald-500" />
                  <p className="text-sm font-semibold text-slate-700">Aucun dossier en souffrance</p>
                  <p className="text-xs">Tous les dossiers du service sont instruits dans les délais prescrits.</p>
                </div>
              )}
            </div>
          )}

          {/* 3. TOUS LES DOSSIERS DU SERVICE */}
          {activeTab === 'DOSSIERS' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FolderOpen size={18} className="text-blue-900" />
                  Dossiers du Service ({filteredServiceDossiers.length})
                </h2>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Rechercher N° suivi, usager..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full sm:w-64 pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="ALL">Tous statuts</option>
                    <option value="SOUMIS">Soumis</option>
                    <option value="EN_VERIFICATION">En vérification</option>
                    <option value="TRANSFERE">Transféré</option>
                    <option value="VALIDE">Validé</option>
                    <option value="REJETE">Rejeté</option>
                  </select>
                </div>
              </div>

              {filteredServiceDossiers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredServiceDossiers.map((d) => renderDossierCard(d, false))}
                </div>
              ) : (
                <div className="p-10 text-center text-slate-400 space-y-2">
                  <FolderOpen size={36} className="mx-auto text-slate-300" />
                  <p className="text-sm font-semibold text-slate-700">Aucun dossier trouvé</p>
                </div>
              )}
            </div>
          )}

          {/* 4. EFFECTIFS, SERVICES & ÉQUIPES */}
          {activeTab === 'AGENTS' && (
            <div className="space-y-6">
              {isOrgResponsable && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <Building2 size={18} className="text-blue-900" />
                        Architecture des Services de l'Organisation ({orgServices.length})
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Chaque service accueille au plus 1 Sous-Responsable et plusieurs Agents instructeurs.
                      </p>
                    </div>
                    <button
                      onClick={() => openCreateMemberModal()}
                      className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm shrink-0"
                    >
                      <PlusCircle size={15} /> Ajouter un Agent / Sous-Responsable
                    </button>
                  </div>

                  {orgServices.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {orgServices.map((srv) => {
                        const sousResp = equipe.find(
                          (m) => m.serviceId === srv.id && m.role === 'ROLE_SOUS_RESPONSABLE'
                        );
                        const nbAgents = equipe.filter(
                          (m) => m.serviceId === srv.id && m.role === 'ROLE_AGENT'
                        ).length;

                        return (
                          <div
                            key={srv.id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono text-[10px] font-bold text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded">
                                  {srv.code}
                                </span>
                                <h3 className="text-sm font-bold text-slate-900 mt-1">{srv.nom}</h3>
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  srv.actif !== false
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {srv.actif !== false ? 'Actif' : 'Inactif'}
                              </span>
                            </div>

                            <div className="space-y-1.5 text-xs pt-2 border-t border-slate-200/70">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500">Sous-Responsable :</span>
                                {sousResp ? (
                                  <span className="font-bold text-indigo-900">
                                    {sousResp.prenom} {sousResp.nom}
                                  </span>
                                ) : (
                                  <span className="text-amber-700 font-semibold italic">À désigner (0/1)</span>
                                )}
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500">Agents instructeurs :</span>
                                <span className="font-bold text-slate-800">{nbAgents} agent(s)</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => openCreateMemberModal(srv.id)}
                              className="w-full py-1.5 px-3 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-blue-900 font-semibold text-[11px] flex items-center justify-center gap-1.5"
                            >
                              <PlusCircle size={13} /> Affecter à ce service
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Aucun service n'est encore configuré pour votre organisation.
                    </p>
                  )}
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users size={18} className="text-blue-900" />
                  {isOrgResponsable
                    ? `Effectifs & Charge de Travail (${dashboard?.agentsCharge?.length || 0})`
                    : `Effectifs & Charge des Agents (${dashboard?.agentsCharge?.length || 0})`}
                </h2>

                {dashboard?.agentsCharge && dashboard.agentsCharge.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dashboard.agentsCharge.map((ag) => {
                      const equipeMember = equipe.find((m) => m.id === ag.agentId);
                      const isSousResp = ag.role === 'ROLE_SOUS_RESPONSABLE';
                      return (
                        <div
                          key={ag.agentId}
                          className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    isSousResp
                                      ? 'bg-indigo-100 text-indigo-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {getRoleBadgeLabel(ag.role || 'ROLE_AGENT')}
                                </span>
                                {ag.actif ? (
                                  <span className="w-2 h-2 rounded-full bg-emerald-500" title="Actif"></span>
                                ) : (
                                  <span className="w-2 h-2 rounded-full bg-slate-300" title="Inactif"></span>
                                )}
                              </div>
                              <div className="text-sm font-bold text-slate-800 truncate">{ag.nomComplet}</div>
                              <span className="text-[11px] text-slate-500 block truncate">{ag.email}</span>
                              {ag.serviceNom && (
                                <span className="text-[11px] font-semibold text-indigo-700 block truncate">
                                  {ag.serviceNom}
                                </span>
                              )}
                              <span className="text-[11px] text-slate-500 block">
                                Actions enregistrées :{' '}
                                <span className="font-semibold text-slate-700">{ag.dossiersTraitesTotal}</span>
                              </span>
                            </div>

                            <div className="text-right space-y-0.5 shrink-0">
                              <span className="text-2xl font-black text-blue-900 block">{ag.dossiersEnCours}</span>
                              <span className="text-[10px] uppercase font-semibold text-slate-400 block">en cours</span>
                            </div>
                          </div>

                          {isOrgResponsable && (
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70">
                              {equipeMember && (
                                <button
                                  type="button"
                                  onClick={() => openEditMemberModal(equipeMember)}
                                  className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-slate-700 text-[11px] font-semibold flex items-center gap-1"
                                >
                                  <Edit3 size={12} /> Modifier
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleToggleMemberActif(ag.agentId)}
                                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 ${
                                  ag.actif
                                    ? 'bg-white border-rose-200 text-rose-700 hover:bg-rose-50'
                                    : 'bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                                }`}
                              >
                                <Power size={12} /> {ag.actif ? 'Désactiver' : 'Activer'}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    Aucun agent ou sous-responsable actuellement rattaché à ce périmètre.
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'FINANCE' && isOrgResponsable && <TreasuryFourEyesPanel />}
          {activeTab === 'IA' && <AiAuditHistoryPanel />}
        </>
      )}

      {/* Modal Réassignation */}
      {dossierAReassigner && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              Réassigner le dossier {dossierAReassigner.numeroSuivi}
            </h3>
            <p className="text-xs text-slate-500">
              Sélectionnez un agent ou sous-responsable actif du service détenteur
              {dossierAReassigner.serviceCourantNom ? ` (${dossierAReassigner.serviceCourantNom})` : ''} :
            </p>

            {reassignCandidates.length === 0 ? (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                Aucun agent ni sous-responsable actif n'est rattaché à ce service.
              </div>
            ) : (
              <select
                value={agentCibleId || ''}
                onChange={(e) => setAgentCibleId(Number(e.target.value))}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-white"
              >
                <option value="">-- Choisir un instructeur --</option>
                {reassignCandidates.map((ag) => (
                  <option key={ag.agentId} value={ag.agentId}>
                    {ag.nomComplet} — {ag.role === 'ROLE_SOUS_RESPONSABLE' ? 'Sous-Responsable' : 'Agent'} (
                    {ag.dossiersEnCours} en cours)
                  </option>
                ))}
              </select>
            )}

            <textarea
              rows={2}
              placeholder="Consigne ou note d'instruction spécifique (optionnelle)..."
              value={noteReassignation}
              onChange={(e) => setNoteReassignation(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-white"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDossierAReassigner(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                onClick={handleReassigner}
                disabled={!agentCibleId || submitting}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow"
              >
                Confirmer la réassignation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Décision Hiérarchique */}
      {dossierAValider && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Validation Hiérarchique Directe</h3>
            <p className="text-xs text-slate-500">
              Dossier : <span className="font-mono font-bold text-blue-900">{dossierAValider.numeroSuivi}</span> (
              {dossierAValider.demarcheTitre})
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDecisionHierarchiqueStatut('VALIDE')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl border ${
                  decisionHierarchiqueStatut === 'VALIDE'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Approuver & Signer
              </button>
              <button
                type="button"
                onClick={() => setDecisionHierarchiqueStatut('REJETE')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl border ${
                  decisionHierarchiqueStatut === 'REJETE'
                    ? 'bg-rose-50 border-rose-500 text-rose-800'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Rejeter formellement
              </button>
            </div>

            {decisionHierarchiqueStatut === 'REJETE' && (
              <textarea
                rows={3}
                placeholder="Motif officiel de rejet hiérarchique (obligatoire)..."
                value={motifHierarchique}
                onChange={(e) => setMotifHierarchique(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-rose-300 bg-white"
              />
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDossierAValider(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleDecisionHierarchique}
                disabled={submitting}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow"
              >
                Valider la décision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Transfert Inter-Services */}
      {dossierATransferer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Transférer le dossier {dossierATransferer.numeroSuivi}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{dossierATransferer.demarcheTitre}</p>
            </div>

            <TransferDossierPanel
              numeroSuivi={dossierATransferer.numeroSuivi}
              excludeServiceId={dossierATransferer.serviceCourantId}
              currentServiceNom={dossierATransferer.serviceCourantNom || dashboard?.nomService}
              onSuccess={() => {
                setFeedback({
                  type: 'success',
                  text: `Dossier ${dossierATransferer.numeroSuivi} transféré vers le service cible avec succès.`,
                });
                setDossierATransferer(null);
                fetchDashboard(selectedServiceId);
              }}
              onCancel={() => setDossierATransferer(null)}
            />
          </div>
        </div>
      )}

      {/* Modal Créer Membre d'Équipe (ROLE_RESPONSABLE) */}
      {showCreateMemberModal && isOrgResponsable && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateMember}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">Ajouter un Membre d'Équipe</h3>

            {memberModalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {memberModalError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nom :</label>
                <input
                  type="text"
                  required
                  value={newMember.nom}
                  onChange={(e) => setNewMember({ ...newMember, nom: e.target.value })}
                  className="w-full p-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Prénom :</label>
                <input
                  type="text"
                  required
                  value={newMember.prenom}
                  onChange={(e) => setNewMember({ ...newMember, prenom: e.target.value })}
                  className="w-full p-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Email professionnel :</label>
              <input
                type="email"
                required
                value={newMember.email}
                onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                className="w-full p-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Téléphone :</label>
                <input
                  type="text"
                  placeholder="+237 6..."
                  value={newMember.telephone}
                  onChange={(e) => setNewMember({ ...newMember, telephone: e.target.value })}
                  className="w-full p-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Mot de passe provisoire :</label>
                <input
                  type="text"
                  placeholder="Civica@2026!"
                  value={newMember.motDePasse}
                  onChange={(e) => setNewMember({ ...newMember, motDePasse: e.target.value })}
                  className="w-full p-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Rôle dans le service :</label>
                <select
                  value={newMember.role}
                  onChange={(e) =>
                    setNewMember({
                      ...newMember,
                      role: e.target.value as 'ROLE_AGENT' | 'ROLE_SOUS_RESPONSABLE',
                    })
                  }
                  className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                >
                  <option value="ROLE_AGENT">Agent Instructeur</option>
                  <option value="ROLE_SOUS_RESPONSABLE">Sous-Responsable (1 max / service)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Service d'affectation :</label>
                <select
                  value={newMember.serviceId || ''}
                  onChange={(e) =>
                    setNewMember({
                      ...newMember,
                      serviceId: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                >
                  <option value="">-- Choisir un service --</option>
                  {orgServices.map((srv) => {
                    const holder =
                      newMember.role === 'ROLE_SOUS_RESPONSABLE'
                        ? equipe.find(
                            (m) => m.serviceId === srv.id && m.role === 'ROLE_SOUS_RESPONSABLE'
                          )
                        : undefined;
                    return (
                      <option key={srv.id} value={srv.id}>
                        {srv.nom}
                        {holder ? ` — Sous-Resp : ${holder.prenom} ${holder.nom}` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateMemberModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow"
              >
                Enregistrer le membre
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Modifier Affectation Membre (ROLE_RESPONSABLE) */}
      {editingMember && isOrgResponsable && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateMember}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900">
              Modifier {editingMember.prenom} {editingMember.nom}
            </h3>
            <p className="text-xs text-slate-500">{editingMember.email}</p>

            {memberModalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                {memberModalError}
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Rôle :</label>
              <select
                value={editMemberRole}
                onChange={(e) =>
                  setEditMemberRole(e.target.value as 'ROLE_AGENT' | 'ROLE_SOUS_RESPONSABLE')
                }
                className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
              >
                <option value="ROLE_AGENT">Agent Instructeur</option>
                <option value="ROLE_SOUS_RESPONSABLE">Sous-Responsable de Service (1 max)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Service rattaché :</label>
              <select
                value={editMemberServiceId}
                onChange={(e) => setEditMemberServiceId(Number(e.target.value))}
                className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
              >
                {orgServices.map((srv) => {
                  const holder =
                    editMemberRole === 'ROLE_SOUS_RESPONSABLE'
                      ? equipe.find(
                          (m) =>
                            m.serviceId === srv.id &&
                            m.role === 'ROLE_SOUS_RESPONSABLE' &&
                            m.id !== editingMember.id
                        )
                      : undefined;
                  return (
                    <option key={srv.id} value={srv.id}>
                      {srv.nom}
                      {holder ? ` — Sous-Resp : ${holder.prenom} ${holder.nom}` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-indigo-900 hover:bg-indigo-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Détails Dossier & Informations de Paiement */}
      {selectedDossierDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-dossier-detail-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-black text-blue-900">
                    {selectedDossierDetail.numeroSuivi}
                  </span>
                  <StatusBadge statut={selectedDossierDetail.statut} />
                </div>
                <h3
                  id="modal-dossier-detail-title"
                  className="text-lg font-extrabold text-slate-900 mt-1"
                >
                  {selectedDossierDetail.demarcheTitre}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Fermer les détails du dossier"
                onClick={() => setSelectedDossierDetail(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block">Citoyen usager</span>
                <span className="font-bold text-slate-900">
                  {selectedDossierDetail.citoyenNomComplet}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Email / Téléphone</span>
                <span className="font-medium text-slate-800 block truncate">
                  {selectedDossierDetail.citoyenEmail}
                </span>
                {selectedDossierDetail.citoyenTelephone && (
                  <span className="text-slate-600">{selectedDossierDetail.citoyenTelephone}</span>
                )}
              </div>
              <div>
                <span className="text-slate-400 block">Service détenteur</span>
                <span className="font-semibold text-indigo-800">
                  {selectedDossierDetail.serviceCourantNom || 'Non assigné'}
                </span>
                {selectedDossierDetail.organisationNom && (
                  <span className="text-slate-500 block">
                    {selectedDossierDetail.organisationNom}
                  </span>
                )}
              </div>
            </div>

            <DossierPaymentCard
              paiement={selectedDossierDetail.paiementConfirme}
              showEmptyState
              compact
              emptyMessage="Aucun paiement confirmé rattaché à ce dossier (démarche exonérée ou en attente de règlement)."
            />

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <Paperclip size={14} className="text-slate-500" />
                <span>Pièces justificatives ({selectedDossierDetail.pieces?.length || 0})</span>
              </h4>
              {selectedDossierDetail.pieces && selectedDossierDetail.pieces.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedDossierDetail.pieces.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-slate-800 truncate">{p.intitule}</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 shrink-0">
                        {p.statutValidation}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Aucune pièce justificative jointe.</p>
              )}
            </div>

            {selectedDossierDetail.historiques && selectedDossierDetail.historiques.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <History size={14} className="text-slate-500" />
                  <span>Historique récent</span>
                </h4>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {selectedDossierDetail.historiques.slice(0, 5).map((h) => (
                    <div
                      key={h.id}
                      className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-800">{h.actionEffectuee}</span>
                        {h.commentaire && (
                          <span className="text-slate-500 block truncate">{h.commentaire}</span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {new Date(h.timestamp).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedDossierDetail(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
