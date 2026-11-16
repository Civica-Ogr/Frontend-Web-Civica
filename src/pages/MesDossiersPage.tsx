import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { citoyenApi } from '../api/citoyen.api';
import { Dossier } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { CardSkeleton } from '../components/common/Skeleton';
import {
  formatModeDisplay,
  formatXaf,
} from '../components/finance/DossierPaymentCard';
import { PaymentMethodIcon } from '../components/finance/PaymentMethodIcon';
import {
  FolderOpen,
  PlusCircle,
  Search,
  Clock,
  ArrowRight,
  FileText,
  AlertCircle,
  CreditCard,
  CheckCircle2,
} from 'lucide-react';

export const MesDossiersPage: React.FC = () => {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    citoyenApi
      .getMesDossiers()
      .then((data) => setDossiers(data))
      .catch((err) => {
        setError(err.response?.data?.message || 'Impossible de récupérer vos dossiers.');
      })
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return isoString;
    }
  };

  const filteredDossiers = dossiers.filter((d) => {
    const matchStatut = filterStatut === 'TOUS' || d.statut === filterStatut;
    const matchQuery =
      searchQuery === '' ||
      d.numeroSuivi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.demarcheTitre.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatut && matchQuery;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* ─── EN-TÊTE ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FolderOpen size={24} className="text-blue-900" />
            <span>Mes Démarches Administratives</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Consultez et suivez l'avancement de vos demandes déposées.
          </p>
        </div>
        <Link
          to="/deposer"
          className="inline-flex items-center gap-2 text-sm font-bold text-white bg-blue-900 hover:bg-blue-800 px-4 py-2.5 rounded-xl shadow-sm transition-colors"
        >
          <PlusCircle size={16} />
          <span>Nouvelle démarche</span>
        </Link>
      </div>

      {/* ─── FILTRES ET RECHERCHE ─── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par N° ou titre..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['TOUS', 'SOUMIS', 'EN_VERIFICATION', 'TRANSFERE', 'VALIDE', 'REJETE'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatut(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                filterStatut === st
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'TOUS' ? 'Tous' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* ─── ÉTAT DE CHARGEMENT SKELETON ─── */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {/* ─── ERREUR ─── */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-rose-800 text-sm">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ─── LISTE DES DOSSIERS ─── */}
      {!loading && !error && (
        <>
          {filteredDossiers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <div className="h-12 w-12 mx-auto bg-slate-100 text-slate-400 rounded-full flex items-center justify-center">
                <FileText size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-800">Aucun dossier trouvé</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchQuery || filterStatut !== 'TOUS'
                  ? 'Aucun dossier ne correspond à vos critères de recherche.'
                  : "Vous n'avez pas encore déposé de démarche administrative sur la plateforme CIVICA."}
              </p>
              <Link
                to="/deposer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 hover:underline pt-2"
              >
                <span>Commencer une démarche maintenant</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDossiers.map((d) => (
                <div
                  key={d.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {d.numeroSuivi}
                      </span>
                      <StatusBadge statut={d.statut} size="sm" />
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                      {d.demarcheTitre}
                    </h3>

                    <div className="space-y-1 text-xs text-slate-500">
                      <div>Service : {d.serviceCourantNom || 'Non assigné'}</div>
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>Déposé le : {formatDate(d.createdAt)}</span>
                      </div>
                    </div>

                    {d.paye && d.paiementConfirme && (
                      <div className="mt-3 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <PaymentMethodIcon
                            mode={d.paiementConfirme.modePaiement}
                            size={20}
                            className="shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-emerald-900 flex items-center gap-1 truncate">
                              <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                              <span>Payé · {formatXaf(d.paiementConfirme.montantTotal)}</span>
                            </div>
                            <div className="text-[10px] text-emerald-700 font-mono truncate">
                              {d.paiementConfirme.quittanceNumero || d.paiementConfirme.referenceTransaction}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold text-emerald-800 shrink-0 truncate max-w-[110px]">
                          {d.paiementConfirme.instrumentMasque ||
                            formatModeDisplay(d.paiementConfirme.modePaiement)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] text-slate-400">
                      {d.pieces?.length || 0} pièce(s) jointe(s)
                    </span>
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/suivi?numero=${d.numeroSuivi}#paiement`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        <CreditCard size={13} />
                        <span>{d.paye ? 'Voir quittance' : 'Quittance / Frais'}</span>
                      </Link>
                      <Link
                        to={`/suivi?numero=${d.numeroSuivi}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 hover:text-blue-700"
                      >
                        <span>Détails & Suivi</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

