import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { demarchesApi } from '../api/demarches.api';
import { citoyenApi } from '../api/citoyen.api';
import { iaApi } from '../api/ia.api';
import { useAuth } from '../context/AuthContext';
import {
  AuditCompletudeDto,
  BaremePaiement,
  Demarche,
  Dossier,
  Paiement,
  ServiceAdministratif,
} from '../types';
import { StepWizard } from '../components/citoyen/StepWizard';
import { PieceUpload } from '../components/citoyen/PieceUpload';
import { PaymentCheckoutPanel } from '../components/finance/PaymentCheckoutPanel';
import { CivicaIaRichText } from '../components/ia/CivicaIaRichText';
import {
  FileText,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Send,
  Lock,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';

export const DeposerDossierPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const preselectedDemarche = searchParams.get('demarche') || '';

  const { isAuthenticated, user } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [demarches, setDemarches] = useState<Demarche[]>([]);
  const [services, setServices] = useState<ServiceAdministratif[]>([]);

  // Form State
  const [selectedDemarcheCode, setSelectedDemarcheCode] = useState(preselectedDemarche);
  const [selectedServiceId, setSelectedServiceId] = useState<number | undefined>(undefined);
  const [priorite, setPriorite] = useState<string>('NORMALE');
  const [piecesToUpload, setPiecesToUpload] = useState<{ intitule: string; file: File }[]>([]);

  // Pre-submission Payment State
  const [varianteCircuit, setVarianteCircuit] = useState<string | undefined>(undefined);
  const [currentBareme, setCurrentBareme] = useState<BaremePaiement | null>(null);
  const [confirmedPayment, setConfirmedPayment] = useState<Paiement | null>(null);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedDossier, setSubmittedDossier] = useState<Dossier | null>(null);

  // Pré-contrôle Civica IA (Chapitre 8)
  const [precheckResult, setPrecheckResult] = useState<AuditCompletudeDto | null>(null);
  const [precheckLoading, setPrecheckLoading] = useState(false);
  const [precheckError, setPrecheckError] = useState<string | null>(null);

  const steps = [
    'Choix Démarche',
    'Service & Priorité',
    'Pièces Justificatives',
    'Paiement des Frais',
    'Confirmation',
  ];

  const goToStep = (step: number) => {
    setError(null);
    setCurrentStep(step);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    Promise.all([demarchesApi.getDemarches(), demarchesApi.getServices()])
      .then(([demList, servList]) => {
        setDemarches(demList);
        setServices(servList);
        if (preselectedDemarche && demList.some((d) => d.code === preselectedDemarche)) {
          setSelectedDemarcheCode(preselectedDemarche);
        }
      })
      .catch((err) => console.error('Erreur chargement métadonnées', err));
  }, [preselectedDemarche]);

  const selectedDemarche = demarches.find((d) => d.code === selectedDemarcheCode);

  // Liste des pièces suggérées selon la démarche choisie
  const getPiecesRequises = (code: string) => {
    switch (code) {
      case 'DEM-CNI':
        return [
          { intitule: "Copie certifiée conforme d'acte de naissance", description: 'Obligatoire pour vérification d’état civil' },
          { intitule: 'Certificat de nationalité camerounaise', description: 'Délivré par le tribunal d’instance' },
          { intitule: 'Ancienne CNI ou déclaration de perte', description: 'En cas de renouvellement' },
        ];
      case 'DEM-ACTE-NAISS':
        return [
          { intitule: "Déclaration d'accouchement de l'hôpital", description: 'Signée par le médecin ou la sage-femme' },
          { intitule: 'Photocopies des CNI des deux parents', description: 'Documents d’identité lisibles' },
          { intitule: 'Copie de l’acte de mariage des parents', description: 'Facultatif si applicable' },
        ];
      case 'DEM-CASIER-JUD':
        return [
          { intitule: 'Photocopie de la Carte Nationale d’Identité (CNI)', description: 'CNI en cours de validité' },
          { intitule: 'Extrait d’acte de naissance', description: 'Pour confirmation de filiation' },
          { intitule: 'Certificat de domicile ou quittance', description: 'Justificatif de résidence actuelle' },
        ];
      default:
        return [
          { intitule: 'Document principal de la démarche', description: 'Format PDF ou image' },
          { intitule: 'Pièce d’identité officielle', description: 'CNI ou Passeport en cours de validité' },
        ];
    }
  };

  const handlePieceSelect = (intitule: string, file: File) => {
    setPrecheckResult(null);
    setPiecesToUpload((prev) => {
      const filtered = prev.filter((p) => p.intitule !== intitule);
      return [...filtered, { intitule, file }];
    });
  };

  const handlePrecheckIa = async () => {
    if (!selectedDemarcheCode) return;
    setPrecheckLoading(true);
    setPrecheckError(null);
    try {
      const result = await iaApi.precheckCompletude({
        demarcheCode: selectedDemarcheCode,
        intitulesPieces: piecesToUpload.map((p) => p.intitule),
      });
      setPrecheckResult(result);
    } catch {
      setPrecheckError('Le pré-contrôle Civica IA est momentanément indisponible.');
    } finally {
      setPrecheckLoading(false);
    }
  };

  const canSubmitDossier = Boolean(
    currentBareme?.gratuit || (confirmedPayment && confirmedPayment.statut === 'CONFIRME')
  );

  const handleSubmit = async () => {
    if (!selectedDemarcheCode) return;
    if (!canSubmitDossier) {
      setError(
        'Le paiement préalable des frais de service est obligatoire avant la soumission du dossier (sauf démarche légalement exonérée).'
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // 1. Dépôt du dossier avec référence du paiement confirmé
      const dossierCree = await citoyenApi.deposerDossier({
        demarcheCode: selectedDemarcheCode,
        serviceId: selectedServiceId,
        priorite: priorite,
        varianteCircuit: varianteCircuit || currentBareme?.varianteCircuit,
        paiementReference: currentBareme?.gratuit
          ? undefined
          : confirmedPayment?.referenceTransaction,
      });

      // 2. Téléversement séquentiel des pièces justificatives
      for (const p of piecesToUpload) {
        try {
          await citoyenApi.ajouterPiece(dossierCree.numeroSuivi, p.intitule, p.file);
        } catch (pieceErr) {
          console.warn(`Erreur lors de l'upload de ${p.intitule}`, pieceErr);
        }
      }

      setSubmittedDossier(dossierCree);
      goToStep(5);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Une erreur est survenue lors de l’enregistrement de votre démarche.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Si l'utilisateur n'est pas connecté, afficher un avertissement avec lien de connexion
  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="h-16 w-16 mx-auto bg-amber-50 text-amber-700 rounded-2xl flex items-center justify-center border border-amber-200">
          <Lock size={32} />
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Authentification Citoyenne Requise
        </h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          Pour garantir la sécurité et la valeur juridique de vos démarches administratives, vous devez être connecté avec un compte vérifié.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/login?redirect=/deposer"
            className="bg-blue-900 hover:bg-blue-800 text-white font-bold px-6 py-3 rounded-xl transition-colors shadow text-sm"
          >
            Se connecter
          </Link>
          <Link
            to="/register"
            className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold px-6 py-3 rounded-xl transition-colors text-sm"
          >
            Créer un compte citoyen
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* ─── EN-TÊTE DU FORMULAIRE ─── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm text-center">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Dépôt d'une Démarche Administrative
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Demandeur : <strong className="text-slate-800">{user?.prenom} {user?.nom}</strong> ({user?.email})
        </p>
        <div className="mt-4">
          <StepWizard currentStep={currentStep} steps={steps} />
        </div>
      </div>

      {/* ─── ERREUR ─── */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-rose-800 text-sm">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ─── ÉTAPE 1 : CHOIX DE LA DÉMARCHE ─── */}
      {currentStep === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
            Étape 1 : Sélectionnez la démarche souhaitée
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {demarches.map((dem) => {
              const isSelected = selectedDemarcheCode === dem.code;
              return (
                <button
                  type="button"
                  key={dem.code}
                  onClick={() => {
                    if (dem.code !== selectedDemarcheCode) {
                      setSelectedDemarcheCode(dem.code);
                      setVarianteCircuit(undefined);
                      setCurrentBareme(null);
                      setConfirmedPayment(null);
                    }
                  }}
                  className={`text-left p-5 rounded-2xl border-2 transition-all flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'border-blue-900 bg-blue-50/50 shadow-md ring-2 ring-blue-900/20'
                      : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-2">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold ${
                        isSelected ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <FileText size={18} />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {dem.titre}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-3">
                      {dem.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-blue-950 font-medium">
                    <Clock size={13} />
                    <span>Délai : {dem.delaiIndicatifJours} jours</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="button"
              disabled={!selectedDemarcheCode}
              onClick={() => goToStep(2)}
              className="bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm flex items-center gap-2 shadow"
            >
              <span>Continuer</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ─── ÉTAPE 2 : SERVICE ADMINISTRATIF & PRIORITÉ ─── */}
      {currentStep === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
            Étape 2 : Service instructeur et modalités
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Service administratif compétent (Optionnel)
              </label>
              <select
                value={selectedServiceId || ''}
                onChange={(e) => {
                  const nextId = e.target.value ? Number(e.target.value) : undefined;
                  if (nextId !== selectedServiceId) {
                    setSelectedServiceId(nextId);
                    setConfirmedPayment(null);
                  }
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Attribution automatique au service compétent</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nom} ({s.organisationNom || 'Administration'})
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-400 mt-1">
                Laissez vide si vous souhaitez que le système oriente automatiquement votre dossier.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Niveau d'urgence / Priorité
              </label>
              <div className="grid grid-cols-2 gap-3 max-w-md">
                <button
                  type="button"
                  onClick={() => setPriorite('NORMALE')}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    priorite === 'NORMALE'
                      ? 'border-blue-900 bg-blue-50/50 font-bold text-blue-900'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-sm font-semibold">Normale</div>
                  <div className="text-xs text-slate-500 font-normal">Délai standard</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPriorite('URGENTE')}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    priorite === 'URGENTE'
                      ? 'border-amber-600 bg-amber-50/50 font-bold text-amber-900'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-sm font-semibold">Urgente</div>
                  <div className="text-xs text-slate-500 font-normal">Traitement prioritaire</div>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-between border-t border-slate-100">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="text-slate-600 hover:text-slate-900 font-semibold px-4 py-2 text-sm flex items-center gap-1.5"
            >
              <ArrowLeft size={16} />
              <span>Retour</span>
            </button>
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm flex items-center gap-2 shadow"
            >
              <span>Continuer vers les pièces</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ─── ÉTAPE 3 : PIÈCES JUSTIFICATIVES ─── */}
      {currentStep === 3 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900">
              Étape 3 : Téléversement des pièces justificatives
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              {piecesToUpload.length} pièce(s) sélectionnée(s)
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Pour la démarche <strong>{selectedDemarche?.titre}</strong>, veuillez fournir les pièces requises ci-dessous pour permettre l'instruction de votre dossier.
          </p>

          <div className="space-y-4">
            {selectedDemarcheCode &&
              getPiecesRequises(selectedDemarcheCode).map((req, i) => (
                <PieceUpload
                  key={i}
                  intituleParDefaut={req.intitule}
                  descriptionPiece={req.description}
                  obligatoire={i === 0}
                  onFileSelect={handlePieceSelect}
                />
              ))}
          </div>

          {/* Pré-contrôle IA de complétude avant dépôt */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-white border border-indigo-200 p-1 flex items-center justify-center shrink-0 shadow-xs">
                  <img
                    src="/civica-logo-mark.svg"
                    alt="Civica IA"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
                    Pré-contrôle Civica IA avant soumission
                  </h3>
                  <p className="text-[11px] text-indigo-900/80">
                    Vérifiez que votre dossier contient bien toutes les pièces attendues avant envoi.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handlePrecheckIa()}
                  disabled={precheckLoading || !selectedDemarcheCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white text-xs font-bold transition-colors"
                >
                  <ShieldCheck size={13} />
                  {precheckLoading ? 'Analyse IA...' : 'Pré-contrôler mes pièces'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent('civica-ia:ask', {
                        detail: {
                          question: `Quelles pièces faut-il pour la démarche ${selectedDemarche?.titre || selectedDemarcheCode} et comment éviter un rejet ?`,
                          demarcheCode: selectedDemarcheCode,
                        },
                      })
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-semibold transition-colors"
                >
                  Demander à Civica IA
                </button>
              </div>
            </div>

            {precheckError && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {precheckError}
              </p>
            )}

            {precheckResult && (
              <div className="bg-white rounded-xl border border-indigo-100 p-3.5 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-800">
                    Estimation de complétude : {precheckResult.scoreCompletude} % ({precheckResult.avisIa})
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    <ShieldCheck size={11} className="text-emerald-600" />
                    {precheckResult.modeDegrade
                      ? 'Repli déterministe'
                      : `Gemini · ${precheckResult.modeleUtilise || 'gemini-3.5-flash-lite'}`}
                    {typeof precheckResult.latenceMs === 'number' ? ` · ${precheckResult.latenceMs} ms` : ''}
                  </span>
                </div>

                <div className="pt-0.5">
                  <CivicaIaRichText text={precheckResult.syntheseAnalyse} compact />
                </div>

                {precheckResult.piecesManquantes.length > 0 && (
                  <div className="text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                    <p className="font-bold mb-1">Pièces potentiellement manquantes :</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {precheckResult.piecesManquantes.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {precheckResult.recommandations.length > 0 && (
                  <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                    {precheckResult.recommandations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="pt-4 flex justify-between border-t border-slate-100">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="text-slate-600 hover:text-slate-900 font-semibold px-4 py-2 text-sm flex items-center gap-1.5"
            >
              <ArrowLeft size={16} />
              <span>Retour</span>
            </button>
            <button
              type="button"
              onClick={() => goToStep(4)}
              disabled={piecesToUpload.length === 0}
              enterKeyHint="next"
              className="bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl transition-colors text-sm flex items-center gap-2 shadow"
            >
              <CreditCard size={16} />
              <span>Continuer vers le paiement</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ─── ÉTAPE 4 : PAIEMENT PRÉALABLE DES FRAIS DE SERVICE ─── */}
      {currentStep === 4 && selectedDemarcheCode && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Étape 4 : Règlement des frais de service avant soumission
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Les frais légaux doivent être réglés et répartis aux institutions compétentes avant l&apos;enregistrement définitif du dossier.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold shrink-0">
                {piecesToUpload.length} pièce(s) prête(s)
              </span>
            </div>

            <PaymentCheckoutPanel
              demarcheCode={selectedDemarcheCode}
              serviceId={selectedServiceId}
              initialVariante={varianteCircuit}
              confirmedPrePayment={confirmedPayment}
              onBaremeLoaded={(bareme) => {
                setCurrentBareme(bareme);
                if (!varianteCircuit) {
                  setVarianteCircuit(bareme.varianteCircuit);
                }
              }}
              onVarianteChange={(newVar, bareme) => {
                setVarianteCircuit(newVar);
                setCurrentBareme(bareme);
                if (
                  bareme.gratuit ||
                  (confirmedPayment &&
                    (confirmedPayment.varianteCircuit || 'STANDARD') !== bareme.varianteCircuit)
                ) {
                  setConfirmedPayment(null);
                }
              }}
              onPaymentSuccess={(p) => {
                setConfirmedPayment(p);
                setError(null);
              }}
            />

            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => goToStep(3)}
                enterKeyHint="previous"
                className="text-slate-600 hover:text-slate-900 font-semibold px-4 py-2 text-sm flex items-center gap-1.5"
              >
                <ArrowLeft size={16} />
                <span>Retour aux pièces</span>
              </button>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <span
                  aria-live="polite"
                  className={`text-xs font-semibold ${
                    canSubmitDossier ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {currentBareme?.gratuit
                    ? 'Exonération confirmée (0 FCFA)'
                    : confirmedPayment?.statut === 'CONFIRME'
                    ? `Quittance ${confirmedPayment.quittanceNumero} prête`
                    : 'Réglez les frais ci-dessus pour soumettre'}
                </span>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold px-6 py-3 min-h-[48px] rounded-xl transition-colors text-sm flex items-center justify-center gap-2 shadow"
                >
                  {submitting ? (
                    <span>Transmission en cours...</span>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Soumettre mon dossier</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── ÉTAPE 5 : CONFIRMATION & ATTRIBUTION DU NUMÉRO ─── */}
      {currentStep === 5 && submittedDossier && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm text-center space-y-6">
            <div className="h-16 w-16 mx-auto bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border-2 border-emerald-200">
              <CheckCircle2 size={36} strokeWidth={2.5} />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Dossier Soumis avec Succès !
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Votre demande et votre quittance de paiement ont bien été transmises et enregistrées dans le registre d&apos;instruction des services administratifs.
              </p>
            </div>

            {/* Numéro de suivi officiel */}
            <div className="max-w-md mx-auto p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
              <span className="text-xs text-blue-800 font-medium uppercase tracking-wider">
                Votre Numéro de Suivi Unique
              </span>
              <div className="text-2xl font-black font-mono text-blue-900 select-all">
                {submittedDossier.numeroSuivi}
              </div>
              <p className="text-[11px] text-slate-500">
                Un email de confirmation vous a été envoyé à <strong>{user?.email}</strong>.
              </p>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
              <Link
                to={`/suivi?numero=${submittedDossier.numeroSuivi}`}
                className="bg-blue-900 hover:bg-blue-800 text-white font-bold px-6 py-3 rounded-xl transition-colors shadow text-sm flex items-center justify-center gap-2"
              >
                <span>Suivre mon dossier en direct</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/mes-dossiers"
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold px-6 py-3 rounded-xl transition-colors text-sm"
              >
                Voir tous mes dossiers
              </Link>
            </div>
          </div>

          <div className="text-left">
            <PaymentCheckoutPanel
              numeroSuivi={submittedDossier.numeroSuivi}
              demarcheCode={submittedDossier.demarcheCode}
            />
          </div>
        </div>
      )}
    </div>
  );
};
