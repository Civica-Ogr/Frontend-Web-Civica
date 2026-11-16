import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { iaApi } from '../../api/ia.api';
import type { AiSuggestionDto, IaStatusDto } from '../../types';

export const AiAuditHistoryPanel: React.FC = () => {
  const [status, setStatus] = useState<IaStatusDto | null>(null);
  const [suggestions, setSuggestions] = useState<AiSuggestionDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statusData, listData] = await Promise.all([
        iaApi.getStatus(),
        iaApi.getRecentSuggestions(),
      ]);
      setStatus(statusData);
      setSuggestions(listData);
    } catch {
      setError("Impossible de charger le journal d'audit Civica IA.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleFeedback = async (id: number, accepted: boolean) => {
    setUpdatingId(id);
    try {
      const updated = await iaApi.recordFeedback(id, accepted);
      setSuggestions((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch {
      setError('Impossible de mettre à jour la validation humaine.');
    } finally {
      setUpdatingId(null);
    }
  };

  const totalGemini = suggestions.filter((s) => !s.modeDegrade).length;
  const totalFallback = suggestions.filter((s) => s.modeDegrade).length;
  const totalValidated = suggestions.filter((s) => s.accepteeParAgent === true).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2.5">
            <img
              src="/civica-logo-mark.svg"
              alt="Logo Civica"
              className="w-6 h-6 rounded-md bg-white p-0.5 border border-slate-200 object-contain shrink-0"
            />
            Supervision &amp; Audit Civica IA (Chapitre 8)
          </h2>
          <p className="text-xs text-slate-600">
            {status?.regleCardinale ||
              "L'IA reste strictement consultative : toute décision administrative engage exclusivement un agent ou responsable humain."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold border border-indigo-200 transition-colors self-start"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {/* Cartes d'état moteur et KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Moteur configuré
          </p>
          <p className="mt-1 text-base font-black text-slate-900 flex items-center gap-1.5">
            {status?.geminiConfigure ? (
              <CheckCircle2 size={16} className="text-emerald-600" />
            ) : (
              <AlertTriangle size={16} className="text-amber-600" />
            )}
            {status?.fournisseurActif || '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Principal : {status?.modelePrincipal || 'gemini-3.5-flash-lite'} · Timeout{' '}
            {status ? `${Math.round(status.timeoutMs / 1000)} s` : '10 s'}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Suggestions journalisées
          </p>
          <p className="mt-1 text-2xl font-black text-indigo-700">{suggestions.length}</p>
          <p className="mt-1 text-[11px] text-slate-500">Table ai_suggestions (audit récent)</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Appels Gemini vs Repli
          </p>
          <p className="mt-1 text-2xl font-black text-slate-900">
            <span className="text-emerald-700">{totalGemini}</span>
            <span className="text-slate-300 mx-1.5">/</span>
            <span className="text-amber-700">{totalFallback}</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Gemini direct / Fallback déterministe</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Validées par un agent
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-700">{totalValidated}</p>
          <p className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
            <ShieldCheck size={12} className="text-emerald-600" />
            Traçabilité validateur_id active
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      )}

      {/* Tableau sémantique accessible avec <caption> et <th scope="col"> */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <caption className="px-5 py-3 text-left text-xs font-bold text-slate-700 bg-slate-50 border-b border-slate-200">
              Historique récent des analyses Civica IA et validations humaines (ai_suggestions)
            </caption>
            <thead className="bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Date</th>
                <th scope="col" className="px-4 py-3 font-bold">Dossier</th>
                <th scope="col" className="px-4 py-3 font-bold">Assistance</th>
                <th scope="col" className="px-4 py-3 font-bold">Moteur &amp; Modèle</th>
                <th scope="col" className="px-4 py-3 font-bold">Latence</th>
                <th scope="col" className="px-4 py-3 font-bold">Demandeur / Validateur</th>
                <th scope="col" className="px-4 py-3 font-bold">Validation humaine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && suggestions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Chargement du journal d&apos;audit IA...
                  </td>
                </tr>
              ) : suggestions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Aucune suggestion IA journalisée pour le moment.
                  </td>
                </tr>
              ) : (
                suggestions.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      {new Date(item.createdAt).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-blue-900 whitespace-nowrap">
                      {item.numeroSuivi || 'Pré-contrôle'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 font-semibold border border-indigo-100">
                        {item.typeAssistance}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            item.modeDegrade
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.fournisseur}
                        </span>
                        <span className="text-slate-500">{item.modele}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      {typeof item.latenceMs === 'number' ? `${item.latenceMs} ms` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div>{item.demandeurNom || 'Usager / Public'}</div>
                      {item.validateurNom && (
                        <div className="text-[11px] text-emerald-700 font-medium">
                          Validé par : {item.validateurNom}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() => void handleFeedback(item.id, true)}
                          title="Marquer la suggestion comme utile / acceptée"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                            item.accepteeParAgent === true
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          <ThumbsUp size={12} />
                          Utile
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() => void handleFeedback(item.id, false)}
                          title="Écarter la suggestion"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                            item.accepteeParAgent === false
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700'
                          }`}
                        >
                          <ThumbsDown size={12} />
                          Écartée
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
