import React from 'react';
import { HistoriqueDossier } from '../../types';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRightLeft,
  FileCheck,
  Send,
  UserCheck,
} from 'lucide-react';

interface TimelineSuiviProps {
  historiques: HistoriqueDossier[];
}

export const TimelineSuivi: React.FC<TimelineSuiviProps> = ({ historiques }) => {
  if (!historiques || historiques.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        Aucun historique d'instruction enregistré pour ce dossier.
      </div>
    );
  }

  // Formatage de la date
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('fr-FR', {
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

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'DEPOT_DOSSIER':
        return <Send size={16} className="text-blue-600" />;
      case 'PRISE_EN_CHARGE':
        return <UserCheck size={16} className="text-sky-600" />;
      case 'TRANSFERT_INTER_SERVICE':
        return <ArrowRightLeft size={16} className="text-amber-600" />;
      case 'VALIDATION':
        return <CheckCircle2 size={16} className="text-emerald-600" />;
      case 'REJET':
        return <AlertCircle size={16} className="text-rose-600" />;
      case 'RETRAIT':
        return <FileCheck size={16} className="text-slate-600" />;
      default:
        return <Clock size={16} className="text-slate-500" />;
    }
  };

  const getActionTitle = (action: string) => {
    switch (action) {
      case 'DEPOT_DOSSIER':
        return 'Dossier déposé par le citoyen';
      case 'PRISE_EN_CHARGE':
        return "Prise en charge par l'agent instructeur";
      case 'TRANSFERT_INTER_SERVICE':
        return 'Transfert vers un autre service compétent';
      case 'VALIDATION':
        return 'Dossier validé et certifié conforme';
      case 'REJET':
        return 'Dossier rejeté';
      case 'RETRAIT':
        return 'Document officiel retiré par le demandeur';
      default:
        return action;
    }
  };

  return (
    <div className="relative pl-6 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {historiques.map((item, idx) => {
        const isLatest = idx === 0;

        return (
          <div key={item.id || idx} className="relative group">
            {/* Rond indicateur */}
            <div
              className={`absolute -left-6 top-0.5 h-6 w-6 rounded-full border-2 bg-white flex items-center justify-center shadow-sm transition-transform ${
                isLatest
                  ? 'border-blue-600 ring-4 ring-blue-100 scale-110'
                  : 'border-slate-300'
              }`}
            >
              {getActionIcon(item.actionEffectuee)}
            </div>

            {/* Contenu de l'événement */}
            <div
              className={`rounded-xl border p-4 shadow-sm transition-all ${
                isLatest
                  ? 'border-blue-200 bg-blue-50/40 shadow-blue-50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                <h4 className="text-sm font-semibold text-slate-900">
                  {getActionTitle(item.actionEffectuee)}
                </h4>
                <time className="text-xs text-slate-500 font-mono">
                  {formatDate(item.timestamp)}
                </time>
              </div>

              {/* Service ou acteur */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-2">
                <span className="font-medium text-slate-800">
                  Acteur : {item.agentNom || 'Système Civica'}
                </span>
                {item.serviceCibleNom && (
                  <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-medium">
                    Destination : {item.serviceCibleNom}
                  </span>
                )}
              </div>

              {/* Commentaire ou motif */}
              {item.commentaire && (
                <div
                  className={`text-xs p-2.5 rounded-lg border leading-relaxed ${
                    item.nouveauStatut === 'REJETE'
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="font-semibold">Observation : </span>
                  {item.commentaire}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
