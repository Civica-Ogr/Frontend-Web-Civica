import React, { useCallback, useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { financeApi } from '../../api/finance.api';
import { useAuth } from '../../context/AuthContext';
import {
  BaremePaiement,
  ModePaiement,
  Paiement,
} from '../../types';
import {
  CheckCircle2,
  Landmark,
  ShieldCheck,
  AlertCircle,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { PaymentMethodIcon } from './PaymentMethodIcon';
import {
  DossierPaymentCard,
  formatModeDisplay,
  formatXaf,
} from './DossierPaymentCard';

interface PaymentCheckoutPanelProps {
  /** Numéro de suivi après soumission ; absent en mode pré-paiement avant dépôt. */
  numeroSuivi?: string;
  demarcheCode?: string;
  serviceId?: number;
  initialVariante?: string;
  initialPaiement?: Paiement | null;
  confirmedPrePayment?: Paiement | null;
  onPaymentSuccess?: (paiement: Paiement) => void;
  onVarianteChange?: (variante: string, bareme: BaremePaiement) => void;
  onBaremeLoaded?: (bareme: BaremePaiement) => void;
}

const MODE_OPTIONS: {
  value: ModePaiement;
  label: string;
  subtitle: string;
}[] = [
  {
    value: 'MOMO',
    label: 'MTN MoMo',
    subtitle: 'Mobile Money (*126#)',
  },
  {
    value: 'OM',
    label: 'Orange Money',
    subtitle: 'Orange Money (#150#)',
  },
  {
    value: 'CARTE_BANCAIRE',
    label: 'Carte Bancaire',
    subtitle: 'Visa / Mastercard / GIMAC',
  },
  {
    value: 'COMPTE_BANCAIRE',
    label: 'Compte Bancaire',
    subtitle: 'Virement / Prélèvement RIB',
  },
];

const matchesPrePaymentScope = (
  p: Paiement,
  demarcheCode: string,
  varianteCircuit: string,
  serviceId?: number
): boolean => {
  if (p.statut !== 'CONFIRME') return false;
  if (p.demarcheCode && p.demarcheCode.toUpperCase() !== demarcheCode.toUpperCase()) return false;
  const pVar = (p.varianteCircuit || 'STANDARD').toUpperCase();
  if (pVar !== varianteCircuit.toUpperCase()) return false;
  if (serviceId !== undefined && p.serviceId !== undefined && p.serviceId !== null) {
    return p.serviceId === serviceId;
  }
  return true;
};

const VARIANTES_ACTE_NAISSANCE = [
  { value: 'EXTRAIT_COPIE', label: 'Copie certifiée / Extrait (1 000 XAF)' },
  { value: 'NORMALE', label: 'Déclaration normale ≤ 90 jours (Gratuit — 0 XAF)' },
  { value: 'TARDIVE', label: 'Déclaration tardive 91–365j / Parquet (1 500 XAF)' },
  { value: 'JUDICIAIRE', label: 'Jugement supplétif > 365j / TPI (5 000 XAF)' },
];

export const PaymentCheckoutPanel: React.FC<PaymentCheckoutPanelProps> = ({
  numeroSuivi,
  demarcheCode,
  serviceId,
  initialVariante,
  initialPaiement,
  confirmedPrePayment,
  onPaymentSuccess,
  onVarianteChange,
  onBaremeLoaded,
}) => {
  const { isAuthenticated } = useAuth();
  const uid = useId();

  const [bareme, setBareme] = useState<BaremePaiement | null>(null);
  const [paiementConfirme, setPaiementConfirme] = useState<Paiement | null>(
    initialPaiement && initialPaiement.statut === 'CONFIRME' ? initialPaiement : null
  );
  const [variante, setVariante] = useState<string>(initialVariante || '');
  const [modePaiement, setModePaiement] = useState<ModePaiement>('MOMO');
  const [phoneInput, setPhoneInput] = useState<string>('+237 677 00 11 22');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardName, setCardName] = useState<string>('');
  const [cardExp, setCardExp] = useState<string>('');
  const [cardCsc, setCardCsc] = useState<string>('');
  const [bankName, setBankName] = useState<string>('');
  const [bankIban, setBankIban] = useState<string>('');
  const [bankHolder, setBankHolder] = useState<string>('');
  const [simulerEchec, setSimulerEchec] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(
    !(initialPaiement && initialPaiement.statut === 'CONFIRME')
  );
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<Paiement | null>(null);

  const loadData = useCallback(async () => {
    if (!(initialPaiement && initialPaiement.statut === 'CONFIRME')) {
      setLoading(true);
    }
    setError(null);
    try {
      if (numeroSuivi) {
        const data = await financeApi.getResumeFinancierDossier(numeroSuivi);
        setBareme(data.bareme);
        setPaiementConfirme(
          data.paiementConfirme ||
            (initialPaiement && initialPaiement.statut === 'CONFIRME' ? initialPaiement : null)
        );
        if (!variante && data.bareme?.varianteCircuit) {
          setVariante(data.bareme.varianteCircuit);
        }
        onBaremeLoaded?.(data.bareme);
        return;
      }

      if (demarcheCode) {
        const fetchedBareme = await financeApi.getBaremeForDemarche(
          demarcheCode,
          variante || initialVariante || undefined,
          serviceId
        );
        setBareme(fetchedBareme);
        const resolvedVar = fetchedBareme.varianteCircuit;
        setVariante(resolvedVar);
        onBaremeLoaded?.(fetchedBareme);

        if (
          confirmedPrePayment &&
          matchesPrePaymentScope(confirmedPrePayment, demarcheCode, resolvedVar, serviceId)
        ) {
          setPaiementConfirme(confirmedPrePayment);
          return;
        }

        if (isAuthenticated && !fetchedBareme.gratuit) {
          try {
            const disponibles = await financeApi.getMesPaiementsDisponibles(demarcheCode);
            const matched = disponibles.find((p) =>
              matchesPrePaymentScope(p, demarcheCode, resolvedVar, serviceId)
            );
            if (matched) {
              setPaiementConfirme(matched);
              onPaymentSuccess?.(matched);
            } else {
              setPaiementConfirme(null);
            }
          } catch {
            setPaiementConfirme(null);
          }
        } else {
          setPaiementConfirme(null);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Impossible de charger les frais de la démarche.');
    } finally {
      setLoading(false);
    }
  }, [numeroSuivi, demarcheCode, serviceId, initialVariante, isAuthenticated]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Synchroniser avec un paiement déjà connu depuis le dossier parent ou un reset de pré-paiement
  useEffect(() => {
    if (initialPaiement && initialPaiement.statut === 'CONFIRME') {
      setPaiementConfirme((prev) => prev || initialPaiement);
    }
  }, [initialPaiement]);

  useEffect(() => {
    if (!numeroSuivi && confirmedPrePayment === null) {
      setPaiementConfirme((prev) => (prev && prev.statut === 'CONFIRME' ? null : prev));
    }
  }, [confirmedPrePayment, numeroSuivi]);

  // Mettre à jour l'aperçu du barème lorsqu'on change de variante (ex. Acte de naissance)
  const handleVarianteChange = async (newVar: string) => {
    setVariante(newVar);
    const code = demarcheCode || bareme?.demarcheCode;
    if (!code) return;
    try {
      const updatedBareme = await financeApi.getBaremeForDemarche(code, newVar, serviceId);
      setBareme(updatedBareme);
      onVarianteChange?.(newVar, updatedBareme);
      onBaremeLoaded?.(updatedBareme);

      if (!numeroSuivi && isAuthenticated && !updatedBareme.gratuit) {
        const disponibles = await financeApi.getMesPaiementsDisponibles(code);
        const matched = disponibles.find((p) =>
          matchesPrePaymentScope(p, code, updatedBareme.varianteCircuit, serviceId)
        );
        setPaiementConfirme(matched || null);
        if (matched) {
          onPaymentSuccess?.(matched);
        }
      } else if (!numeroSuivi && updatedBareme.gratuit) {
        setPaiementConfirme(null);
      }
    } catch {
      // Conserver le barème courant en cas d'erreur transitoire
    }
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const instrument =
        modePaiement === 'CARTE_BANCAIRE'
          ? cardNumber
          : modePaiement === 'COMPTE_BANCAIRE'
          ? bankIban
          : phoneInput;

      const activeCode = demarcheCode || bareme?.demarcheCode;
      const activeVariante = variante || bareme?.varianteCircuit || undefined;

      const paiement = await financeApi.initierPaiement({
        ...(numeroSuivi
          ? { numeroSuivi }
          : { demarcheCode: activeCode, serviceId }),
        modePaiement,
        varianteCircuit: activeVariante,
        numeroInstrument: instrument,
        simulerEchec,
      });

      setLastAttempt(paiement);
      if (paiement.statut === 'CONFIRME') {
        setPaiementConfirme(paiement);
        if (numeroSuivi) {
          await loadData();
        }
        onPaymentSuccess?.(paiement);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Une erreur est survenue lors du traitement du paiement.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const dejaPaye = Boolean(paiementConfirme && paiementConfirme.statut === 'CONFIRME');

  // 1. Cas où le paiement est déjà confirmé -> Afficher la Quittance Officielle & Allocations immédiatement
  if (dejaPaye && paiementConfirme) {
    return <DossierPaymentCard paiement={paiementConfirme} sectionId="paiement" />;
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm animate-pulse space-y-4">
        <div className="h-5 w-1/3 bg-slate-200 rounded" />
        <div className="h-24 w-full bg-slate-100 rounded-xl" />
      </div>
    );
  }

  if (!bareme) {
    if (error) {
      return (
        <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs">
          {error}
        </div>
      );
    }
    return null;
  }

  // 2. Cas où le dossier nécessite un règlement (ou exonération choisie)
  return (
    <section
      id="paiement"
      aria-label="Paiement des droits légaux"
      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      {/* En-tête bleu officiel */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 px-6 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-400/20 border border-amber-300/30 text-amber-300 flex items-center justify-center shrink-0">
            <Landmark size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-200">
              Recette Numérique · Répartition Automatique Trésor
            </span>
            <h3 className="text-base sm:text-lg font-black tracking-tight">
              Règlement des Droits Légaux — {bareme.demarcheTitre}
            </h3>
          </div>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <span className="text-[10px] uppercase tracking-wider text-blue-200 block">
            Montant officiel à acquitter
          </span>
          <span className="text-xl sm:text-2xl font-black text-amber-300">
            {bareme.gratuit ? 'Exonéré (0 FCFA)' : formatXaf(bareme.montantTotal)}
          </span>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Sélecteur de variante pour l'acte de naissance */}
        {(demarcheCode === 'DEM-ACTE-NAISS' || bareme.demarcheCode === 'DEM-ACTE-NAISS') && (
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-2">
            <label
              htmlFor={`${uid}-variante`}
              className="block text-xs font-bold uppercase tracking-wider text-blue-950"
            >
              Circuit réglementaire de l&apos;État Civil
            </label>
            <select
              id={`${uid}-variante`}
              value={variante || 'EXTRAIT_COPIE'}
              onChange={(e) => handleVarianteChange(e.target.value)}
              className="w-full sm:max-w-md px-3.5 py-2.5 min-h-[44px] rounded-xl border border-blue-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              {VARIANTES_ACTE_NAISSANCE.map((v) => (
                <option key={v.value} value={v.value}>
                  {v.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-blue-900/80">{bareme.referenceLegale}</p>
          </div>
        )}

        {/* Prévisualisation transparente de la clé de répartition multi-institutions */}
        {!bareme.gratuit && bareme.repartitionPrevue.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>Répartition transparente inter-institutions</span>
              </span>
              <span className="text-[11px] text-slate-500">{bareme.referenceLegale}</span>
            </div>

            {/* Barre visuelle proportionnelle */}
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-100">
              {bareme.repartitionPrevue.map((part, idx) => (
                <div
                  key={part.organisationCode + idx}
                  style={{ width: `${part.pourcentage}%` }}
                  className={
                    idx === 0
                      ? 'bg-blue-900'
                      : idx === 1
                      ? 'bg-emerald-600'
                      : 'bg-amber-500'
                  }
                  title={`${part.organisationNom} : ${part.pourcentage}%`}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bareme.repartitionPrevue.map((part, idx) => (
                <div
                  key={part.organisationCode + idx}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        idx === 0 ? 'bg-blue-900' : idx === 1 ? 'bg-emerald-600' : 'bg-amber-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {part.organisationNom}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {part.libelleQuotePart}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-black text-slate-900">
                      {formatXaf(part.montantPrevu)}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500">
                      {part.pourcentage}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Retour sur tentative échouée (BPMN P6 branche ECHOUE) */}
        {lastAttempt?.statut === 'ECHOUE' && (
          <div
            role="alert"
            aria-live="polite"
            className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-600" />
            <div>
              <div className="font-bold">
                Transaction refusée par la passerelle ({lastAttempt.referenceTransaction})
              </div>
              <p className="mt-0.5 text-rose-800">
                Aucun montant n&apos;a été débité ni réparti sur les portefeuilles institutionnels. Vous pouvez réessayer avec un autre moyen de paiement.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Formulaire de paiement accessible */}
        {bareme.gratuit ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-3">
            <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
            <span>
              Cette variante administrative est <strong>légalement exonérée de frais</strong> (0 FCFA). Aucun paiement n&apos;est requis.
            </span>
          </div>
        ) : !isAuthenticated ? (
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock size={20} className="text-blue-900 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600">
                <strong className="text-slate-900 block">Authentification requise pour payer</strong>
                Connectez-vous à votre compte citoyen pour régler ces droits et obtenir votre quittance électronique.
              </div>
            </div>
            <Link
              to={`/login?redirect=${encodeURIComponent(numeroSuivi ? '/suivi?numero=' + numeroSuivi : '/deposer')}`}
              className="px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold text-center shrink-0"
            >
              Se connecter pour payer
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePaySubmit} className="space-y-5 pt-2 border-t border-slate-100">
            <fieldset className="space-y-3">
              <legend className="text-xs font-bold uppercase tracking-wider text-slate-700">
                1. Choisissez votre moyen de paiement
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {MODE_OPTIONS.map((opt) => {
                  const checked = modePaiement === opt.value;
                  const inputId = `${uid}-mode-${opt.value}`;
                  return (
                    <label
                      key={opt.value}
                      htmlFor={inputId}
                      className={`cursor-pointer p-3.5 rounded-xl border-2 transition-all flex items-center gap-3 min-h-[72px] ${
                        checked
                          ? 'border-blue-900 bg-blue-50/70 shadow-sm ring-2 ring-blue-900/15'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                      }`}
                    >
                      <input
                        type="radio"
                        id={inputId}
                        name={`mode-${uid}`}
                        value={opt.value}
                        checked={checked}
                        onChange={() => setModePaiement(opt.value)}
                        className="accent-blue-900 shrink-0"
                      />
                      <PaymentMethodIcon
                        mode={opt.value}
                        size={40}
                        className="shrink-0 drop-shadow-xs"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {opt.label}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                          {opt.subtitle}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* En-tête visuel du moyen sélectionné */}
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <PaymentMethodIcon mode={modePaiement} size={28} className="shrink-0" />
              <div className="text-xs">
                <span className="text-slate-500">Moyen sélectionné : </span>
                <strong className="text-slate-900">{formatModeDisplay(modePaiement)}</strong>
              </div>
            </div>

            {/* Champs contextuels respectant autofill-payment-form */}
            {(modePaiement === 'MOMO' || modePaiement === 'OM') && (
              <div className="max-w-md space-y-1.5">
                <label
                  htmlFor={`${uid}-tel`}
                  className="block text-xs font-bold text-slate-700"
                >
                  Numéro {modePaiement === 'MOMO' ? 'MTN MoMo (Mobile Money)' : 'Orange Money (OM)'}
                </label>
                <input
                  id={`${uid}-tel`}
                  name="tel"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  enterKeyHint="done"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+237 6XX XX XX XX"
                  className="w-full px-4 py-2.5 min-h-[48px] text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700 font-mono"
                />
                <span className="text-[11px] text-slate-500 block">
                  Environnement de simulation académique : aucun débit réel ne sera effectué.
                </span>
              </div>
            )}

            {modePaiement === 'CARTE_BANCAIRE' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor={`${uid}-cc-number`} className="block text-xs font-bold text-slate-700">
                    Numéro de carte bancaire
                  </label>
                  <input
                    id={`${uid}-cc-number`}
                    name="cc-number"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    enterKeyHint="next"
                    maxLength={19}
                    pattern="[\d ]{13,19}"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full px-4 py-2.5 min-h-[48px] text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700 font-mono"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor={`${uid}-cc-name`} className="block text-xs font-bold text-slate-700">
                    Nom complet sur la carte
                  </label>
                  <input
                    id={`${uid}-cc-name`}
                    name="cc-name"
                    type="text"
                    autoComplete="cc-name"
                    enterKeyHint="next"
                    maxLength={50}
                    pattern="[\p{L} \-\.']+"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="ARNAUD KAMGA"
                    className="w-full px-4 py-2.5 min-h-[48px] text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={`${uid}-cc-exp`} className="block text-xs font-bold text-slate-700">
                    Date d&apos;expiration
                  </label>
                  <span id={`${uid}-exp-hint`} className="block text-[11px] text-slate-500">
                    Format : MM/AA
                  </span>
                  <input
                    id={`${uid}-cc-exp`}
                    name="cc-exp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    enterKeyHint="next"
                    aria-describedby={`${uid}-exp-hint`}
                    maxLength={5}
                    placeholder="12/28"
                    required
                    value={cardExp}
                    onChange={(e) => setCardExp(e.target.value)}
                    className="w-full px-4 py-2.5 min-h-[48px] text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={`${uid}-cc-csc`} className="block text-xs font-bold text-slate-700">
                    Code de sécurité (CVV / CVC)
                  </label>
                  <span id={`${uid}-csc-hint`} className="block text-[11px] text-slate-500">
                    3 ou 4 chiffres au dos de la carte
                  </span>
                  <input
                    id={`${uid}-cc-csc`}
                    name="cc-csc"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    enterKeyHint="done"
                    aria-describedby={`${uid}-csc-hint`}
                    maxLength={4}
                    pattern="[0-9]{3,4}"
                    placeholder="123"
                    required
                    value={cardCsc}
                    onChange={(e) => setCardCsc(e.target.value)}
                    className="w-full px-4 py-2.5 min-h-[48px] text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700 font-mono"
                  />
                </div>
              </div>
            )}

            {modePaiement === 'COMPTE_BANCAIRE' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                <div className="space-y-1.5">
                  <label htmlFor={`${uid}-bank-name`} className="block text-xs font-bold text-slate-700">
                    Établissement bancaire
                  </label>
                  <input
                    id={`${uid}-bank-name`}
                    name="bank-name"
                    type="text"
                    autoComplete="organization"
                    enterKeyHint="next"
                    maxLength={80}
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="Ex. Afriland First Bank / BICEC"
                    className="w-full px-4 py-2.5 min-h-[48px] text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor={`${uid}-bank-holder`} className="block text-xs font-bold text-slate-700">
                    Titulaire du compte
                  </label>
                  <input
                    id={`${uid}-bank-holder`}
                    name="bank-holder"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    maxLength={80}
                    pattern="[\p{L} \-\.']+"
                    required
                    value={bankHolder}
                    onChange={(e) => setBankHolder(e.target.value)}
                    placeholder="Nom complet du titulaire"
                    className="w-full px-4 py-2.5 min-h-[48px] text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor={`${uid}-bank-iban`} className="block text-xs font-bold text-slate-700">
                    Numéro de compte bancaire (RIB / IBAN)
                  </label>
                  <span id={`${uid}-iban-hint`} className="block text-[11px] text-slate-500">
                    Saisissez votre numéro de compte ou IBAN en un seul bloc (10 à 34 caractères).
                  </span>
                  <input
                    id={`${uid}-bank-iban`}
                    name="bank-iban"
                    type="text"
                    inputMode="text"
                    enterKeyHint="done"
                    aria-describedby={`${uid}-iban-hint`}
                    maxLength={34}
                    pattern="[A-Za-z0-9 \-]{10,34}"
                    required
                    value={bankIban}
                    onChange={(e) => setBankIban(e.target.value)}
                    placeholder="CM21 10005 00001 32145678901 88"
                    className="w-full px-4 py-2.5 min-h-[48px] text-base sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-700 font-mono"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simulerEchec}
                  onChange={(e) => setSimulerEchec(e.target.checked)}
                  className="accent-rose-600 w-4 h-4"
                />
                <span>Simuler un échec passerelle (test branche BPMN P6)</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className={`px-6 py-3 min-h-[48px] rounded-xl font-bold text-sm text-white shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                  simulerEchec
                    ? 'bg-rose-700 hover:bg-rose-600'
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                {submitting ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>Traitement de la transaction...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={17} />
                    <span>
                      {simulerEchec
                        ? `Tester échec (${formatXaf(bareme.montantTotal)})`
                        : `Payer ${formatXaf(bareme.montantTotal)} maintenant`}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
