import React from 'react';
import { Paiement } from '../../types';
import {
  CheckCircle2,
  Printer,
  Receipt,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { PaymentMethodIcon } from './PaymentMethodIcon';

export const formatXaf = (val: number): string =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(val) + ' FCFA';

export const formatModeDisplay = (mode?: string): string => {
  switch (mode) {
    case 'MOMO':
      return 'MTN MoMo (MOMO)';
    case 'OM':
      return 'Orange Money (OM)';
    case 'CARTE_BANCAIRE':
      return 'Carte Bancaire';
    case 'COMPTE_BANCAIRE':
      return 'Compte Bancaire';
    case 'MTN_MOMO':
      return 'MTN Mobile Money';
    case 'ORANGE_MONEY':
      return 'Orange Money';
    case 'GUICHET_TRESOR':
      return 'Guichet Trésor';
    default:
      return mode || 'Paiement CIVICA';
  }
};

export const downloadPaymentReceipt = (p: Paiement): void => {
  const lines = [
    'REPUBLIQUE DU CAMEROUN - PLATEFORME CIVICA',
    'QUITTANCE OFFICIELLE DE PAIEMENT ELECTRONIQUE',
    '====================================================',
    `Numero de Quittance   : ${p.quittanceNumero || p.referenceTransaction}`,
    `Reference Transaction : ${p.referenceTransaction}`,
    `Dossier               : ${p.numeroSuivi || 'Pre-paiement (avant soumission)'}`,
    `Demarche              : ${p.demarcheTitre} (${p.varianteCircuit || 'STANDARD'})`,
    `Usager                : ${p.citoyenNomComplet}`,
    `Montant Regle         : ${formatXaf(p.montantTotal)}`,
    `Mode de Paiement      : ${formatModeDisplay(p.modePaiement)} (${p.instrumentMasque || ''})`,
    `Date Confirmation     : ${new Date(p.confirmedAt || p.createdAt).toLocaleString('fr-FR')}`,
    '',
    'REPARTITION MULTI-INSTITUTIONS (PaymentAllocation) :',
    ...(p.allocations || []).map(
      (a) =>
        ` - ${a.organisationNom} (${a.organisationCode}) : ${a.pourcentage}% => ${formatXaf(a.montantAlloue)} [${a.libelleQuotePart}]`
    ),
    '====================================================',
    'Document genere automatiquement par CIVICA Tresor Public.',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Quittance-${p.quittanceNumero || p.numeroSuivi || p.referenceTransaction}.txt`;
  a.click();
  URL.revokeObjectURL(url);
};

interface DossierPaymentCardProps {
  paiement?: Paiement | null;
  sectionId?: string;
  showEmptyState?: boolean;
  compact?: boolean;
  emptyMessage?: string;
}

/**
 * Affiche la quittance confirmée, le moyen de paiement, les références et la répartition
 * multi-institutions d'un dossier déjà réglé. Réutilisé dans le suivi citoyen et l'instruction agent/responsable.
 */
export const DossierPaymentCard: React.FC<DossierPaymentCardProps> = ({
  paiement,
  sectionId,
  showEmptyState = false,
  compact = false,
  emptyMessage = 'Aucun paiement enregistré sur ce dossier (démarche exonérée à 0 FCFA ou en attente de règlement).',
}) => {
  if (!paiement || paiement.statut !== 'CONFIRME') {
    if (!showEmptyState) return null;
    return (
      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
        <AlertCircle size={16} className="shrink-0 text-amber-600" />
        <span>{emptyMessage}</span>
      </div>
    );
  }

  return (
    <section
      id={sectionId}
      aria-label="Quittance officielle et détails de paiement"
      className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm overflow-hidden"
    >
      <div
        className={`bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          compact ? 'px-4 py-3' : 'px-6 py-4'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Receipt size={18} />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-200 block">
              Trésor Public du Cameroun · Quittance Certifiée
            </span>
            <h3 className={`${compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'} font-black font-mono`}>
              {paiement.quittanceNumero || paiement.referenceTransaction}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-xs font-bold">
            <CheckCircle2 size={14} /> Paiement Confirmé
          </span>
          <button
            type="button"
            onClick={() => downloadPaymentReceipt(paiement)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 text-xs font-bold shadow-sm transition-colors"
          >
            <Printer size={14} />
            <span>Télécharger quittance</span>
          </button>
        </div>
      </div>

      <div className={compact ? 'p-4 space-y-4' : 'p-6 space-y-5'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-slate-500 block">Montant acquitté</span>
            <span className="text-base font-black text-emerald-700">
              {formatXaf(paiement.montantTotal)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block mb-1">Moyen de paiement</span>
            <div className="flex items-center gap-2">
              <PaymentMethodIcon mode={paiement.modePaiement} size={24} className="shrink-0" />
              <div className="min-w-0">
                <span className="font-bold text-slate-900 block truncate">
                  {paiement.instrumentMasque || formatModeDisplay(paiement.modePaiement)}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {formatModeDisplay(paiement.modePaiement)}
                </span>
              </div>
            </div>
          </div>
          <div>
            <span className="text-slate-500 block">Référence transaction</span>
            <span className="font-mono font-bold text-slate-900 break-all">
              {paiement.referenceTransaction}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Horodatage confirmation</span>
            <span className="font-semibold text-slate-900">
              {new Date(paiement.confirmedAt || paiement.createdAt).toLocaleString('fr-FR')}
            </span>
          </div>
        </div>

        {paiement.allocations && paiement.allocations.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-emerald-600" />
              <span>Ventilation vers les portefeuilles institutionnels</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {paiement.allocations.map((alloc) => (
                <div
                  key={alloc.id}
                  className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {alloc.organisationNom}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {alloc.libelleQuotePart}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-black text-blue-900">
                      {formatXaf(alloc.montantAlloue)}
                    </div>
                    <div className="text-[10px] font-bold text-emerald-700">
                      {alloc.pourcentage}% crédités
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
