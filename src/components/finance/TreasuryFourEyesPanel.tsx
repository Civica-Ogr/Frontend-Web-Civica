import React, { useEffect, useId, useRef, useState } from 'react';
import { financeApi } from '../../api/finance.api';
import { useAuth } from '../../context/AuthContext';
import {
  FinanceOverview,
  InstitutionWallet,
  WithdrawalRequest,
} from '../../types';
import {
  Landmark,
  Wallet,
  Lock,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Clock,
  Receipt,
  RefreshCw,
  AlertCircle,
  Split,
} from 'lucide-react';

export const TreasuryFourEyesPanel: React.FC = () => {
  const { user } = useAuth();
  const uid = useId();

  const [overview, setOverview] = useState<FinanceOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal Création Retrait (Phase 1 des 4 yeux)
  const createDialogRef = useRef<HTMLDialogElement>(null);
  const [selectedWallet, setSelectedWallet] = useState<InstitutionWallet | null>(null);
  const [montant, setMontant] = useState<string>('');
  const [compteBeneficiaire, setCompteBeneficiaire] = useState<string>('CM21-10005-00001-32145678901-88');
  const [motif, setMotif] = useState<string>('');

  // Modal Décision 4 Yeux (Phase 2)
  const decisionDialogRef = useRef<HTMLDialogElement>(null);
  const [decisionTarget, setDecisionTarget] = useState<WithdrawalRequest | null>(null);
  const [decisionAction, setDecisionAction] = useState<'AUTHORIZE' | 'REJECT'>('AUTHORIZE');
  const [decisionComment, setDecisionComment] = useState<string>('');

  const formatXaf = (val: number) =>
    new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(val || 0) + ' FCFA';

  const loadOverview = async () => {
    setLoading(true);
    try {
      const data = await financeApi.getFinanceOverview();
      setOverview(data);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Impossible de charger les portefeuilles institutionnels.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  // Fallback light-dismiss pour <dialog> sur navigateurs ne supportant pas encore closedby
  useEffect(() => {
    const attachBackdropClose = (dlg: HTMLDialogElement | null, onClose: () => void) => {
      if (!dlg || 'closedBy' in HTMLDialogElement.prototype) return () => { };
      const handler = (event: MouseEvent) => {
        if (event.target !== dlg) return;
        const rect = dlg.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) {
          dlg.close();
          onClose();
        }
      };
      dlg.addEventListener('click', handler);
      return () => dlg.removeEventListener('click', handler);
    };

    const clean1 = attachBackdropClose(createDialogRef.current, () => setSelectedWallet(null));
    const clean2 = attachBackdropClose(decisionDialogRef.current, () => setDecisionTarget(null));
    return () => {
      clean1();
      clean2();
    };
  }, []);

  const openCreateModal = (wallet: InstitutionWallet) => {
    setSelectedWallet(wallet);
    setMontant(String(Math.min(wallet.soldeDisponible, 2500)));
    setMotif('');
    setFeedback(null);
    createDialogRef.current?.showModal();
  };

  const closeCreateModal = () => {
    createDialogRef.current?.close();
    setSelectedWallet(null);
  };

  const openDecisionModal = (wr: WithdrawalRequest, action: 'AUTHORIZE' | 'REJECT') => {
    setDecisionTarget(wr);
    setDecisionAction(action);
    setDecisionComment('');
    setFeedback(null);
    decisionDialogRef.current?.showModal();
  };

  const closeDecisionModal = () => {
    decisionDialogRef.current?.close();
    setDecisionTarget(null);
  };

  const handleCreateWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWallet) return;
    const numericMontant = Number(montant);
    if (!Number.isFinite(numericMontant) || numericMontant < 100) {
      setFeedback({ type: 'error', text: 'Veuillez saisir un montant valide (minimum 100 FCFA).' });
      return;
    }

    setSubmitting(true);
    try {
      const created = await financeApi.createWithdrawal({
        walletId: selectedWallet.id,
        montant: numericMontant,
        compteBeneficiaire: compteBeneficiaire.trim(),
        motif: motif.trim(),
      });
      closeCreateModal();
      setFeedback({
        type: 'success',
        text: `Demande ${created.referenceDemande} enregistrée (${formatXaf(created.montant)} bloqués en attente d'une 2e validation).`,
      });
      await loadOverview();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors de la création du retrait.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionTarget) return;
    if (decisionAction === 'REJECT' && !decisionComment.trim()) {
      setFeedback({ type: 'error', text: 'Un motif explicite est obligatoire en cas de refus.' });
      return;
    }

    setSubmitting(true);
    try {
      if (decisionAction === 'AUTHORIZE') {
        const res = await financeApi.authorizeWithdrawal(decisionTarget.id, decisionComment.trim() || undefined);
        setFeedback({
          type: 'success',
          text: `Retrait ${res.referenceDemande} approuvé et exécuté (${formatXaf(res.montant)} décaissés).`,
        });
      } else {
        const res = await financeApi.rejectWithdrawal(decisionTarget.id, decisionComment.trim());
        setFeedback({
          type: 'success',
          text: `Retrait ${res.referenceDemande} refusé : ${formatXaf(res.montant)} réintégrés au solde disponible.`,
        });
      }
      closeDecisionModal();
      await loadOverview();
    } catch (err: any) {
      closeDecisionModal();
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Erreur lors de la décision financière.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Chargement de la trésorerie institutionnelle...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Feedback dynamique accessible */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between gap-3 ${feedback.type === 'success'
            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
            : 'bg-rose-50 text-rose-900 border border-rose-200'
            }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Fermer la notification"
            className="text-slate-500 hover:text-slate-800"
          >
            ✕
          </button>
        </div>
      )}

      {/* Bandeau Principe des Quatre Yeux (Livrable 15) */}
      <div className="bg-gradient-to-r from-indigo-950 via-blue-950 to-slate-900 rounded-2xl p-5 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-black tracking-tight">
            Séparation Stricte Ordonnateur / Contrôleur Financier
          </h2>
          <p className="text-xs text-blue-200 max-w-2xl">
            Tout décaissement bloque immédiatement les fonds en réserve (<code>DEMANDE</code>) et exige la présence et la signature du responsable.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs">
            <span className="text-blue-200 block text-[10px]">Opérateur actif</span>
            <strong className="font-bold text-white">
              {user?.prenom} {user?.nom} ({user?.role.replace('ROLE_', '')})
            </strong>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw size={14} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* 4 Cartes KPIs Trésorerie */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Encaissé</span>
            <Receipt size={18} className="text-blue-900" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {formatXaf(overview?.totalEncaisseGlobal || 0)}
          </div>
          <div className="text-[11px] text-slate-500">
            {overview?.nombrePaiementsConfirmes || 0} paiement(s) citoyen(s) quittancé(s)
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">Solde Disponible</span>
            <Wallet size={18} className="text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">
            {formatXaf(overview?.totalDisponibleGlobal || 0)}
          </div>
          <div className="text-[11px] text-emerald-700/80">Fonds mobilisables pour retrait</div>
        </div>

        <div className="bg-amber-50/60 rounded-2xl border border-amber-200 p-5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">Réserve Bloquée</span>
            <Lock size={18} className="text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-800">
            {formatXaf(overview?.totalBloqueGlobal || 0)}
          </div>
          <div className="text-[11px] text-amber-800/80">
            {overview?.nombreRetraitsEnAttente || 0} demande(s) en attente de validation
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Décaissé</span>
            <ArrowUpRight size={18} className="text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-indigo-950">
            {formatXaf(overview?.totalDecaisseGlobal || 0)}
          </div>
          <div className="text-[11px] text-slate-500">Virements exécutés après double signature</div>
        </div>
      </div>

      {/* Portefeuilles Internes des Institutions (InstitutionWallet) */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
          <Landmark size={16} className="text-blue-900" />
          <span>Portefeuilles Internes Trésor Public ({overview?.wallets.length || 0})</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {overview?.wallets.map((w) => {
            const totalBase = Math.max(w.totalEncaisse, 1);
            const pctDispo = Math.round((w.soldeDisponible / totalBase) * 100);
            const pctBloque = Math.round((w.soldeBloque / totalBase) * 100);
            const pctDecaisse = Math.max(0, 100 - pctDispo - pctBloque);

            return (
              <div
                key={w.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4 hover:border-blue-300 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200">
                        {w.organisationCode}
                      </span>
                      <h4 className="text-sm font-black text-slate-900 mt-1.5 leading-snug">
                        {w.organisationNom}
                      </h4>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 inline-block">
                    {w.numeroCompteTresor}
                  </div>
                </div>

                {/* Soldes chiffrés */}
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-500">Solde disponible</span>
                    <span className="text-lg font-black text-emerald-700">
                      {formatXaf(w.soldeDisponible)}
                    </span>
                  </div>

                  {/* Barre de répartition disponible / bloqué / décaissé */}
                  {w.totalEncaisse > 0 && (
                    <div className="h-2 w-full rounded-full overflow-hidden flex bg-slate-100">
                      <div style={{ width: `${pctDispo}%` }} className="bg-emerald-500" title="Disponible" />
                      <div style={{ width: `${pctBloque}%` }} className="bg-amber-400" title="Fonds réservés (en attente de validation)" />
                      <div style={{ width: `${pctDecaisse}%` }} className="bg-indigo-400" title="Décaissé" />
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Encaissé</span>
                      <strong className="text-slate-800">{formatXaf(w.totalEncaisse)}</strong>
                    </div>
                    <div>
                      <span className="text-amber-600 block">Bloqué</span>
                      <strong className="text-amber-700">{formatXaf(w.soldeBloque)}</strong>
                    </div>
                    <div>
                      <span className="text-indigo-600 block">Décaissé</span>
                      <strong className="text-indigo-800">{formatXaf(w.totalDecaisse)}</strong>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={w.soldeDisponible < 100}
                  onClick={() => openCreateModal(w)}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-900 hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowUpRight size={15} />
                  <span>
                    {w.soldeDisponible >= 100
                      ? 'Initier un retrait (Phase 1)'
                      : 'Solde insuffisant (< 100 FCFA)'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* File des Demandes de Retrait (Workflow Quatre Yeux) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert size={18} className="text-amber-600" />
              <span>Contrôle des Demandes de Retrait (Double Validation)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Validation croisée obligatoire : aucun ordonnateur ne peut autoriser son propre décaissement.
            </p>
          </div>
        </div>

        {!overview?.retraits || overview.retraits.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            Aucune demande de décaissement enregistrée pour le moment. Initiez-en une depuis un portefeuille approvisionné ci-dessus.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <caption className="sr-only">
                Liste des demandes de retrait financier soumises à la double validation hiérarchique
              </caption>
              <thead>
                <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th scope="col" className="py-3 px-4 font-bold">Référence &amp; Institution</th>
                  <th scope="col" className="py-3 px-4 font-bold">Montant</th>
                  <th scope="col" className="py-3 px-4 font-bold">Demandeur (Phase 1)</th>
                  <th scope="col" className="py-3 px-4 font-bold">Validateur (Phase 2)</th>
                  <th scope="col" className="py-3 px-4 font-bold">Statut</th>
                  <th scope="col" className="py-3 px-4 font-bold text-right">Décision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {overview.retraits.map((wr) => (
                  <tr key={wr.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-blue-950">{wr.referenceDemande}</div>
                      <div className="font-semibold text-slate-800">{wr.organisationNom}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1" title={wr.motif}>
                        {wr.motif} · <code>{wr.compteBeneficiaire}</code>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900 whitespace-nowrap">
                      {formatXaf(wr.montant)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{wr.requestedByNom}</div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(wr.createdAt).toLocaleString('fr-FR')}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {wr.authorizedByNom ? (
                        <div>
                          <div className="font-semibold text-slate-800">{wr.authorizedByNom}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">
                            {wr.commentaireDecision}
                          </div>
                        </div>
                      ) : (
                        <span className="text-amber-700 italic text-[11px]">
                          En attente d&apos;un contrôleur distinct
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {wr.statut === 'DEMANDE' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">
                          <Clock size={12} /> Fonds Bloqués
                        </span>
                      )}
                      {wr.statut === 'EXECUTE' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900">
                          <CheckCircle2 size={12} /> Exécuté
                        </span>
                      )}
                      {wr.statut === 'REFUSE' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-900">
                          <XCircle size={12} /> Refusé (Débloqué)
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {wr.statut === 'DEMANDE' ? (
                        wr.canCurrentUserDecide ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openDecisionModal(wr, 'AUTHORIZE')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-colors"
                            >
                              Approuver
                            </button>
                            <button
                              type="button"
                              onClick={() => openDecisionModal(wr, 'REJECT')}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] transition-colors"
                            >
                              Refuser
                            </button>
                          </div>
                        ) : (
                          <span
                            title={wr.fourEyesBlockReason}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-semibold border border-slate-200"
                          >
                            <Lock size={12} className="text-amber-600" />
                            <span>Bloqué (Vous êtes l&apos;initiateur)</span>
                          </span>
                        )
                      ) : (
                        <span className="text-[11px] text-slate-400">Clôturée</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Journal des Répartitions Financières (PaymentAllocation) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Split size={18} className="text-blue-900" />
            <span>Journal des Répartitions Automatiques (PaymentAllocation)</span>
          </h3>
          <p className="text-xs text-slate-500">
            Traçabilité exacte des quotes-parts créditées sur chaque portefeuille suite aux paiements citoyens.
          </p>
        </div>

        {!overview?.allocationsRecentes || overview.allocationsRecentes.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Aucune allocation enregistrée. Réglez un dossier (ex. CNI 10 000 FCFA ou Casier Judiciaire 2 500 FCFA) pour observer la ventilation automatique.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <caption className="sr-only">Journal des allocations financières inter-institutions</caption>
              <thead>
                <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th scope="col" className="py-2.5 px-4 font-bold">Date</th>
                  <th scope="col" className="py-2.5 px-4 font-bold">Dossier / Tx</th>
                  <th scope="col" className="py-2.5 px-4 font-bold">Institution Bénéficiaire</th>
                  <th scope="col" className="py-2.5 px-4 font-bold">Quote-part</th>
                  <th scope="col" className="py-2.5 px-4 font-bold text-right">Montant Crédité</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {overview.allocationsRecentes.map((alloc) => (
                  <tr key={alloc.id} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(alloc.createdAt).toLocaleString('fr-FR')}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-mono font-bold text-blue-900">
                        {alloc.numeroSuivi || 'Pré-paiement (avant dépôt)'}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">{alloc.referenceTransaction}</div>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-slate-800">{alloc.organisationNom}</div>
                      <div className="text-[11px] text-slate-500">{alloc.libelleQuotePart}</div>
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-700">{alloc.pourcentage}%</td>
                    <td className="py-2.5 px-4 text-right font-black text-emerald-700 whitespace-nowrap">
                      + {formatXaf(alloc.montantAlloue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Dialog natif Phase 1 : Création de demande de retrait */}
      <dialog
        ref={createDialogRef}
        {...({ closedby: 'any' } as any)}
        aria-labelledby={`${uid}-create-title`}
        className="m-auto w-full max-w-lg rounded-2xl border border-slate-200 p-0 shadow-2xl backdrop:bg-slate-900/60 backdrop:backdrop-blur-xs"
      >
        <form onSubmit={handleCreateWithdrawal} className="p-6 space-y-5 bg-white">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                Phase 1 · Initiation Ordonnateur
              </span>
              <h4 id={`${uid}-create-title`} className="text-lg font-black text-slate-900">
                Demande de Décaissement
              </h4>
              {selectedWallet && (
                <p className="text-xs text-slate-500">
                  {selectedWallet.organisationNom} · Disponible :{' '}
                  <strong className="text-emerald-700">{formatXaf(selectedWallet.soldeDisponible)}</strong>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={closeCreateModal}
              aria-label="Fermer la fenêtre"
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label htmlFor={`${uid}-montant`} className="block text-xs font-bold text-slate-700">
                Montant à décaisser (FCFA)
              </label>
              <input
                id={`${uid}-montant`}
                type="text"
                inputMode="numeric"
                required
                value={montant}
                onChange={(e) => setMontant(e.target.value.replace(/[^0-9.]/g, ''))}
                placeholder="Ex : 2500"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor={`${uid}-benef`} className="block text-xs font-bold text-slate-700">
                Compte bénéficiaire (IBAN / Compte Trésor / Opérateur)
              </label>
              <input
                id={`${uid}-benef`}
                type="text"
                required
                value={compteBeneficiaire}
                onChange={(e) => setCompteBeneficiaire(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor={`${uid}-motif`} className="block text-xs font-bold text-slate-700">
                Motif budgétaire &amp; pièce justificative
              </label>
              <textarea
                id={`${uid}-motif`}
                rows={3}
                required
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
                placeholder="Ex : Approvisionnement régie état civil / Indemnités d'enrôlement"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={closeCreateModal}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
            >
              {submitting ? 'Blocage en cours...' : 'Soumettre & bloquer les fonds'}
            </button>
          </div>
        </form>
      </dialog>

      {/* Dialog natif Phase 2 : Validation ou Refus 4 Yeux */}
      <dialog
        ref={decisionDialogRef}
        {...({ closedby: 'any' } as any)}
        aria-labelledby={`${uid}-decision-title`}
        className="m-auto w-full max-w-lg rounded-2xl border border-slate-200 p-0 shadow-2xl backdrop:bg-slate-900/60 backdrop:backdrop-blur-xs"
      >
        <form onSubmit={handleDecisionSubmit} className="p-6 space-y-5 bg-white">
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                Phase 2 · Double Validation Financière
              </span>
              <h4 id={`${uid}-decision-title`} className="text-lg font-black text-slate-900">
                {decisionAction === 'AUTHORIZE'
                  ? 'Contre-signer & Exécuter le Retrait'
                  : 'Rejeter le Retrait & Débloquer les Fonds'}
              </h4>
            </div>
            <button
              type="button"
              onClick={closeDecisionModal}
              aria-label="Fermer la fenêtre"
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              ✕
            </button>
          </div>

          {decisionTarget && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Référence :</span>
                <strong className="font-mono text-slate-900">{decisionTarget.referenceDemande}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Montant :</span>
                <strong className="text-blue-950">{formatXaf(decisionTarget.montant)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Demandeur (Phase 1) :</span>
                <strong className="text-slate-800">{decisionTarget.requestedByNom}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bénéficiaire :</span>
                <strong className="font-mono text-slate-800">{decisionTarget.compteBeneficiaire}</strong>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor={`${uid}-dec-comment`} className="block text-xs font-bold text-slate-700">
              {decisionAction === 'AUTHORIZE'
                ? 'Commentaire d’audit (optionnel)'
                : 'Motif du refus (obligatoire)'}
            </label>
            <textarea
              id={`${uid}-dec-comment`}
              rows={3}
              required={decisionAction === 'REJECT'}
              value={decisionComment}
              onChange={(e) => setDecisionComment(e.target.value)}
              placeholder={
                decisionAction === 'AUTHORIZE'
                  ? 'Ex : Contrôle budgétaire conforme, virement autorisé.'
                  : 'Ex : Pièce justificative manquante / Montant erroné.'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={closeDecisionModal}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm disabled:opacity-50 ${decisionAction === 'AUTHORIZE'
                ? 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-rose-600 hover:bg-rose-500'
                }`}
            >
              {submitting
                ? 'Validation...'
                : decisionAction === 'AUTHORIZE'
                  ? 'Confirmer et Décaisser'
                  : 'Confirmer le Refus'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};
