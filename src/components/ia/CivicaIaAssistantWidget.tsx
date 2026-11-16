import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Cpu,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
  AlertTriangle,
} from 'lucide-react';
import { iaApi } from '../../api/ia.api';
import { useAuth } from '../../context/AuthContext';
import type { CivicaIaMessage, IaStatusDto } from '../../types';
import { CivicaIaRichText } from './CivicaIaRichText';

interface UiMessage extends CivicaIaMessage {
  id: string;
  sourceProvider?: string;
  modeleUtilise?: string;
  modeDegrade?: boolean;
  latenceMs?: number;
  avertissement?: string;
  suggestionsRapides?: string[];
}

export interface CivicaIaAskEventDetail {
  question: string;
  numeroSuivi?: string;
  demarcheCode?: string;
  pageContexte?: string;
  autoSend?: boolean;
}

const HINT_ID = 'civica-ia-input-hint';

export const CivicaIaAssistantWidget: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<IaStatusDto | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeNumeroSuivi, setActiveNumeroSuivi] = useState<string | undefined>(undefined);
  const [activeDemarcheCode, setActiveDemarcheCode] = useState<string | undefined>(undefined);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const routeNumero = searchParams.get('numero') || undefined;
  const effectiveNumero = activeNumeroSuivi || routeNumero;

  useEffect(() => {
    let cancelled = false;
    iaApi
      .getStatus()
      .then((res) => {
        if (!cancelled) setStatus(res);
      })
      .catch(() => {
        // Le widget reste utilisable même si le statut initial n'a pas pu être chargé
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const closeDrawer = useCallback(() => {
    setOpen(false);
  }, []);

  // Fermeture au clavier via la touche Échap lorsque le panneau est ouvert
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, closeDrawer]);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  const sendQuestion = useCallback(
    async (
      rawQuestion: string,
      overrides?: { numeroSuivi?: string; demarcheCode?: string; pageContexte?: string }
    ) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || sending) return;

      setErrorMsg(null);
      const userMsg: UiMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
      };
      const historyForApi: CivicaIaMessage[] = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user' as const, content: trimmed },
      ].slice(-8);

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setSending(true);

      try {
        const res = await iaApi.chat({
          question: trimmed,
          numeroSuivi: overrides?.numeroSuivi ?? effectiveNumero,
          demarcheCode: overrides?.demarcheCode ?? activeDemarcheCode,
          pageContexte: overrides?.pageContexte ?? location.pathname,
          historique: historyForApi.slice(0, -1),
        });

        const botMsg: UiMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reponse,
          sourceProvider: res.sourceProvider,
          modeleUtilise: res.modeleUtilise,
          modeDegrade: res.modeDegrade,
          latenceMs: res.latenceMs,
          avertissement: res.avertissement,
          suggestionsRapides: res.suggestionsRapides,
        };
        setMessages((prev) => [...prev, botMsg]);
      } catch {
        setErrorMsg(
          'Impossible de joindre le service Civica IA pour le moment. Vérifiez votre connexion ou réessayez.'
        );
      } finally {
        setSending(false);
      }
    },
    [sending, messages, effectiveNumero, activeDemarcheCode, location.pathname]
  );

  // Écoute des déclencheurs contextuels depuis n'importe quelle page (SuiviDossier, Déposer, Dashboards...)
  useEffect(() => {
    const handleAskEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<CivicaIaAskEventDetail>).detail;
      if (!detail?.question) return;
      if (detail.numeroSuivi) setActiveNumeroSuivi(detail.numeroSuivi);
      if (detail.demarcheCode) setActiveDemarcheCode(detail.demarcheCode);
      setOpen(true);
      if (detail.autoSend !== false) {
        void sendQuestion(detail.question, {
          numeroSuivi: detail.numeroSuivi,
          demarcheCode: detail.demarcheCode,
          pageContexte: detail.pageContexte,
        });
      } else {
        setInput(detail.question);
      }
    };
    window.addEventListener('civica-ia:ask', handleAskEvent);
    return () => window.removeEventListener('civica-ia:ask', handleAskEvent);
  }, [sendQuestion]);

  const getContextualQuickPrompts = (): string[] => {
    const role = user?.role;
    if (role === 'ROLE_AGENT' || role === 'ROLE_RESPONSABLE' || role === 'ROLE_SOUS_RESPONSABLE' || role === 'ROLE_SUPER_ADMIN') {
      return [
        'Comment interpréter le score de complétude Civica IA ?',
        'Bonnes pratiques pour motiver un refus administratif',
        'Quand utiliser le repli déterministe ?',
      ];
    }
    if (location.pathname.startsWith('/deposer')) {
      return [
        'Quelles pièces justificatives faut-il préparer avant le dépôt ?',
        'Comment fonctionne le pré-contrôle IA des pièces ?',
        'Quels formats de fichiers sont acceptés ?',
      ];
    }
    if (location.pathname.startsWith('/suivi')) {
      return [
        effectiveNumero
          ? `Expliquez-moi les étapes de traitement pour mon dossier ${effectiveNumero}`
          : 'Que signifient les différents statuts de suivi ?',
        'Que faire si un complément de dossier est demandé ?',
        'Comment obtenir ma quittance après paiement ?',
      ];
    }
    return [
      'Comment déposer une demande sur Civica ?',
      'Comment suivre l’avancement de mon dossier ?',
      'Mon traitement par Civica IA est-il confidentiel ?',
    ];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleKeyDownInput = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendQuestion(input);
    }
  };

  return (
    <aside aria-label="Assistant Civica IA">
      {/* Bouton flottant accessible sur toutes les interfaces Web */}
      {!open && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="civica-ia-drawer"
            className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-800 text-white shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.99] transition-all border border-indigo-400/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
          >
            <span className="w-8 h-8 rounded-full bg-white p-1 flex items-center justify-center shadow-sm shrink-0">
              <img
                src="/civica-logo-mark.svg"
                alt=""
                className="w-full h-full object-contain"
              />
            </span>
            <div className="text-left">
              <div className="text-xs font-extrabold tracking-tight leading-tight flex items-center gap-1.5">
                Civica IA
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    status?.geminiConfigure ? 'bg-emerald-400' : 'bg-amber-300'
                  }`}
                  title={status?.geminiConfigure ? 'Moteur IA connecté' : 'Assistance hors-ligne'}
                />
              </div>
              <div className="text-[10px] text-indigo-100/90 leading-tight">
                {status?.geminiConfigure ? 'En ligne · Aide 24/7' : 'Assistant consultatif'}
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Tiroir / Drawer Civica IA */}
      {open && (
        <>
          {/* Arrière-plan cliquable pour fermer le tiroir */}
          <div
            className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={closeDrawer}
            aria-hidden="true"
          />

          <section
            id="civica-ia-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="civica-ia-title"
            className="fixed bottom-0 right-0 sm:bottom-5 sm:right-5 z-50 w-full sm:w-[430px] h-[88vh] sm:h-[620px] max-h-[92vh] bg-white sm:rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            <header className="px-4 py-3.5 bg-gradient-to-r from-indigo-800 via-blue-800 to-slate-900 text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-sm shrink-0">
                  <img
                    src="/civica-logo-mark.svg"
                    alt="Logo Civica IA"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h2 id="civica-ia-title" className="text-sm font-extrabold truncate">
                    Civica IA — Assistant Administratif
                  </h2>
                  <div className="flex items-center gap-1.5 text-[11px] text-indigo-100 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <Cpu size={11} />
                      {status?.geminiConfigure
                        ? `Moteur IA actif (${status.modelePrincipal})`
                        : 'Assistance locale active'}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <ShieldCheck size={11} />
                      PII anonymisées
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([]);
                      setErrorMsg(null);
                    }}
                    title="Nouvelle conversation"
                    aria-label="Nouvelle conversation"
                    className="p-2 rounded-lg text-indigo-100 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Fermer Civica IA"
                  className="p-2 rounded-lg text-indigo-100 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </header>

            {/* Bannière de contexte actif (numéro suivi / page) */}
            {(effectiveNumero || status?.regleCardinale) && (
              <div className="px-4 py-2 bg-indigo-50/80 border-b border-indigo-100 text-[11px] text-indigo-950 flex items-center justify-between gap-2">
                <span className="truncate">
                  {effectiveNumero ? (
                    <>
                      Contexte dossier : <strong className="font-mono">{effectiveNumero}</strong>
                    </>
                  ) : (
                    'Avis strictement consultatif — décision finale humaine.'
                  )}
                </span>
                {activeNumeroSuivi && (
                  <button
                    type="button"
                    onClick={() => setActiveNumeroSuivi(undefined)}
                    className="text-indigo-700 hover:underline font-semibold shrink-0"
                  >
                    Détacher
                  </button>
                )}
              </div>
            )}

            {/* Fil de conversation (live-region montée uniquement quand le tiroir est ouvert) */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50"
              aria-live="polite"
            >
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm text-xs text-slate-700 space-y-2">
                    <p className="font-bold text-slate-900 flex items-center gap-2">
                      <img
                        src="/civica-logo-mark.svg"
                        alt=""
                        className="w-5 h-5 object-contain shrink-0"
                      />
                      Bienvenue sur Civica IA
                    </p>
                    <p className="leading-relaxed">
                      Je vous aide à vérifier vos pièces justificatives, comprendre l&apos;état
                      d&apos;un dossier ou clarifier une décision administrative — sans jamais
                      remplacer la validation humaine d&apos;un agent habilité.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Suggestions pour cette page
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {getContextualQuickPrompts().map((prompt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => void sendQuestion(prompt)}
                          className="text-left text-xs px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-800 transition-colors"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {msg.role === 'user' ? (
                      <div className="max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[0.8125rem] leading-[1.5] whitespace-pre-wrap [overflow-wrap:anywhere] bg-indigo-700 text-white rounded-br-sm">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="max-w-[94%] rounded-2xl px-4 py-3 bg-white border border-slate-200 rounded-bl-sm shadow-sm">
                        <CivicaIaRichText text={msg.content} />
                      </div>
                    )}

                    {msg.role === 'assistant' && (
                      <div className="mt-1.5 max-w-[90%] space-y-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-500">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-semibold ${
                              msg.modeDegrade
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {msg.modeDegrade ? (
                              <AlertTriangle size={10} />
                            ) : (
                              <CheckCircle2 size={10} />
                            )}
                            {msg.modeDegrade ? 'Repli déterministe' : 'Gemini IA'}
                          </span>
                          {msg.modeleUtilise && <span>{msg.modeleUtilise}</span>}
                          {typeof msg.latenceMs === 'number' && <span>· {msg.latenceMs} ms</span>}
                        </div>

                        {msg.avertissement && (
                          <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                            {msg.avertissement}
                          </p>
                        )}

                        {msg.suggestionsRapides && msg.suggestionsRapides.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {msg.suggestionsRapides.map((chip, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => void sendQuestion(chip)}
                                className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 transition-colors"
                              >
                                {chip}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              {sending && (
                <div className="flex items-start">
                  <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-slate-200 text-xs text-slate-500 flex items-center gap-2 shadow-sm">
                    <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    Civica IA analyse votre demande...
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {errorMsg}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Formulaire d'envoi avec texte d'aide placé AU-DESSUS du champ et lié via aria-describedby */}
            <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200 space-y-2">
              <p id={HINT_ID} className="text-[10px] text-slate-500 leading-snug">
                Avis consultatif uniquement. Évitez de saisir vos mots de passe ou numéros bancaires ;
                les identifiants personnels sont masqués avant envoi.
              </p>

              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={2}
                  maxLength={1500}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDownInput}
                  aria-label="Votre question pour Civica IA"
                  aria-describedby={HINT_ID}
                  placeholder="Posez votre question (Entrée pour envoyer)..."
                  className="flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Envoyer la question"
                  className="h-10 px-3.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:opacity-45 disabled:cursor-not-allowed text-white flex items-center justify-center gap-1.5 text-xs font-bold transition-colors shrink-0"
                >
                  <Send size={14} />
                  <span className="hidden sm:inline">Envoyer</span>
                </button>
              </div>
            </form>
          </section>
        </>
      )}
    </aside>
  );
};
