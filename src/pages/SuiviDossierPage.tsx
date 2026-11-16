import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { citoyenApi } from '../api/citoyen.api';
import { Dossier } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { TimelineSuivi } from '../components/citoyen/TimelineSuivi';
import { PieceUpload } from '../components/citoyen/PieceUpload';
import { TimelineSkeleton } from '../components/common/Skeleton';
import { PaymentCheckoutPanel } from '../components/finance/PaymentCheckoutPanel';
import {
  formatModeDisplay,
  formatXaf,
} from '../components/finance/DossierPaymentCard';
import { PaymentMethodIcon } from '../components/finance/PaymentMethodIcon';
import {
  Search,
  FileText,
  AlertCircle,
  Clock,
  Download,
  PlusCircle,
  CheckCircle2,
  Receipt,
} from 'lucide-react';

export const SuiviDossierPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialNumero = searchParams.get('numero') || '';

  const [numeroSuivi, setNumeroSuivi] = useState(initialNumero);
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal / zone d'ajout d'une pièce manquante
  const [showAddPiece, setShowAddPiece] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const fetchDossier = async (num: string) => {
    if (!num.trim()) return;
    setLoading(true);
    setError(null);
    setUploadSuccess(null);
    try {
      const data = await citoyenApi.suivreDossierPublic(num.trim());
      setDossier(data);
    } catch (err: any) {
      setDossier(null);
      setError(
        err.response?.data?.message ||
          `Aucun dossier trouvé avec le numéro "${num}". Veuillez vérifier votre saisie.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialNumero) {
      fetchDossier(initialNumero);
    }
  }, [initialNumero]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (numeroSuivi.trim()) {
      setSearchParams({ numero: numeroSuivi.trim() });
      fetchDossier(numeroSuivi);
    }
  };

  const handleUploadMissingPiece = async (intitule: string, file: File) => {
    if (!dossier) return;
    setUploadLoading(true);
    setUploadSuccess(null);
    try {
      await citoyenApi.ajouterPiece(dossier.numeroSuivi, intitule, file);
      setUploadSuccess('La pièce justificative a été téléversée avec succès.');
      setShowAddPiece(false);
      // Rafraîchir les données du dossier
      fetchDossier(dossier.numeroSuivi);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors du téléversement de la pièce.');
    } finally {
      setUploadLoading(false);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* ─── BARRE DE RECHERCHE ─── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Suivi en temps réel de votre démarche
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Saisissez votre numéro de référence au format <code className="font-mono text-blue-900 font-semibold">CIVICA-YYYY-MM-DD-DOS-XXX</code>
        </p>

        <form onSubmit={handleSearch} className="mt-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={numeroSuivi}
              onChange={(e) => setNumeroSuivi(e.target.value)}
              placeholder="Ex : CIVICA-2026-11-14-DOS-001"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono text-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm shadow-sm flex items-center justify-center gap-2"
          >
            <Search size={16} />
            <span>Consulter</span>
          </button>
        </form>
      </div>

      {/* ─── CHARGEMENT SKELETON ─── */}
      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="h-6 w-1/3 bg-slate-200 animate-pulse rounded"></div>
          <TimelineSkeleton />
        </div>
      )}

      {/* ─── ERREUR ─── */}
      {error && !loading && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex items-start gap-3 text-rose-800">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <div className="text-sm">
            <span className="font-bold">Dossier introuvable : </span>
            {error}
          </div>
        </div>
      )}

      {/* ─── MESSAGE DE SUCCÈS UPLOAD ─── */}
      {uploadSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-800 text-sm">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {/* ─── DÉTAIL DU DOSSIER RETROUVÉ ─── */}
      {dossier && !loading && (
        <div className="space-y-6">
          {/* CARTE D'EN-TÊTE DU DOSSIER */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Numéro de suivi officiel
                </span>
                <h2 className="text-xl sm:text-2xl font-black font-mono text-blue-900">
                  {dossier.numeroSuivi}
                </h2>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge statut={dossier.statut} size="lg" />
                {dossier.paye && dossier.paiementConfirme && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    Payé · {formatXaf(dossier.paiementConfirme.montantTotal)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent('civica-ia:ask', {
                        detail: {
                          question: `Expliquez clairement le statut actuel (${dossier.statut}) de mon dossier ${dossier.numeroSuivi} et les prochaines étapes.`,
                          numeroSuivi: dossier.numeroSuivi,
                          demarcheCode: dossier.demarcheCode,
                        },
                      })
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold transition-colors"
                >
                  <img
                    src="/civica-logo-mark.svg"
                    alt=""
                    className="w-4 h-4 rounded-full bg-white p-[1px] object-contain"
                  />
                  Expliquer avec Civica IA
                </button>
              </div>
            </div>

            {dossier.paye && dossier.paiementConfirme && (
              <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <PaymentMethodIcon
                    mode={dossier.paiementConfirme.modePaiement}
                    size={26}
                    className="shrink-0"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-bold text-emerald-950 flex items-center gap-1.5 flex-wrap">
                      <Receipt size={13} className="text-emerald-700 shrink-0" />
                      <span>Quittance {dossier.paiementConfirme.quittanceNumero}</span>
                      <span className="text-emerald-700">·</span>
                      <span>{formatXaf(dossier.paiementConfirme.montantTotal)}</span>
                    </div>
                    <div className="text-[11px] text-emerald-800 flex flex-wrap gap-x-3 gap-y-0.5">
                      <span>
                        Mode :{' '}
                        <strong>
                          {dossier.paiementConfirme.instrumentMasque ||
                            formatModeDisplay(dossier.paiementConfirme.modePaiement)}
                        </strong>
                      </span>
                      <span>
                        Réf. :{' '}
                        <strong className="font-mono">
                          {dossier.paiementConfirme.referenceTransaction}
                        </strong>
                      </span>
                      <span>
                        Réglé le :{' '}
                        <strong>
                          {new Date(
                            dossier.paiementConfirme.confirmedAt ||
                              dossier.paiementConfirme.createdAt
                          ).toLocaleString('fr-FR')}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>
                <a
                  href="#paiement"
                  className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 font-bold hover:bg-emerald-100 transition-colors shrink-0"
                >
                  Quittance &amp; répartition ↓
                </a>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Démarche</span>
                <span className="text-slate-800 font-semibold">{dossier.demarcheTitre}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Service compétent</span>
                <span className="text-slate-800 font-semibold">
                  {dossier.serviceCourantNom || 'En attente d’attribution'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Date de dépôt</span>
                <span className="text-slate-800 font-semibold">{formatDate(dossier.createdAt)}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Délai estimé</span>
                <span className="text-slate-800 font-semibold">
                  {dossier.delaiIndicatifJours} jours ouvrés
                </span>
              </div>
            </div>

            {dossier.motifRejet && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-bold">Motif du rejet administratif : </span>
                  {dossier.motifRejet}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent('civica-ia:ask', {
                        detail: {
                          question: `Aidez-moi à comprendre ce motif de rejet et quelles pièces fournir pour régulariser mon dossier ${dossier.numeroSuivi} : "${dossier.motifRejet}"`,
                          numeroSuivi: dossier.numeroSuivi,
                          demarcheCode: dossier.demarcheCode,
                        },
                      })
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-rose-100 text-rose-800 border border-rose-300 font-semibold shrink-0"
                >
                  <img
                    src="/civica-logo-mark.svg"
                    alt=""
                    className="w-3.5 h-3.5 rounded-full bg-white p-[1px] object-contain"
                  />{' '}
                  Comprendre avec Civica IA
                </button>
              </div>
            )}
          </div>

          <div id="paiement">
            <PaymentCheckoutPanel
              numeroSuivi={dossier.numeroSuivi}
              demarcheCode={dossier.demarcheCode}
              initialPaiement={dossier.paiementConfirme}
              onPaymentSuccess={() => fetchDossier(dossier.numeroSuivi)}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* COLONNE GAUCHE / CENTRALE : TIMELINE DU CIRCUIT */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Clock size={18} className="text-blue-900" />
                  <span>Historique et étapes d'instruction</span>
                </h3>
                <span className="text-xs text-slate-400 font-medium">
                  {dossier.historiques?.length || 0} événement(s)
                </span>
              </div>

              <TimelineSuivi
                historiques={dossier.historiques || []}
              />
            </div>

            {/* COLONNE DROITE : PIÈCES JUSTIFICATIVES */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <FileText size={18} className="text-blue-900" />
                    <span>Pièces jointes</span>
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">
                    {dossier.pieces?.length || 0} document(s)
                  </span>
                </div>

                <div className="space-y-3">
                  {(!dossier.pieces || dossier.pieces.length === 0) ? (
                    <p className="text-xs text-slate-400 text-center py-4">
                      Aucune pièce jointe enregistrée.
                    </p>
                  ) : (
                    dossier.pieces.map((piece) => (
                      <div
                        key={piece.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-800 line-clamp-1">
                            {piece.intitule}
                          </span>
                          <StatusBadge statut={piece.statutValidation} size="sm" />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>{(piece.tailleOctets / (1024 * 1024)).toFixed(2)} Mo</span>
                          {piece.urlTelechargement && (
                            <a
                              href={piece.urlTelechargement}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-700 hover:text-blue-900 font-semibold inline-flex items-center gap-1"
                            >
                              <Download size={12} />
                              <span>Télécharger</span>
                            </a>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Bouton pour ajouter une pièce complémentaire si le dossier n'est pas encore finalisé */}
              {dossier.statut !== 'VALIDE' && dossier.statut !== 'RETIRE' && (
                <div className="pt-4 border-t border-slate-100">
                  {!showAddPiece ? (
                    <button
                      type="button"
                      onClick={() => setShowAddPiece(true)}
                      className="w-full py-2.5 px-3 rounded-xl border border-dashed border-blue-600 text-blue-900 hover:bg-blue-50 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <PlusCircle size={15} />
                      <span>Ajouter une pièce complémentaire</span>
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <PieceUpload
                        onFileSelect={handleUploadMissingPiece}
                        intituleParDefaut="Pièce complémentaire"
                        disabled={uploadLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowAddPiece(false)}
                        className="w-full text-center text-xs text-slate-500 hover:text-slate-800"
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
