import React from 'react';
import { StatutDossier, StatutPiece } from '../../types';
import { CheckCircle2, Clock, AlertCircle, ArrowRightLeft, ShieldCheck, FileCheck } from 'lucide-react';

interface StatusBadgeProps {
  statut: StatutDossier | StatutPiece | string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ statut, size = 'md' }) => {
  let label = statut;
  let bgClass = 'bg-slate-100 text-slate-800 border-slate-300';
  let Icon = Clock;

  switch (statut) {
    case 'SOUMIS':
      label = 'Soumis';
      bgClass = 'bg-blue-50 text-blue-800 border-blue-200';
      Icon = Clock;
      break;
    case 'EN_VERIFICATION':
      label = 'En vérification';
      bgClass = 'bg-sky-50 text-sky-800 border-sky-200';
      Icon = Clock;
      break;
    case 'TRANSFERE':
      label = 'Transféré';
      bgClass = 'bg-amber-50 text-amber-800 border-amber-200';
      Icon = ArrowRightLeft;
      break;
    case 'VALIDE':
      label = 'Validé';
      bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
      Icon = CheckCircle2;
      break;
    case 'REJETE':
      label = 'Rejeté';
      bgClass = 'bg-rose-50 text-rose-800 border-rose-200';
      Icon = AlertCircle;
      break;
    case 'RETIRE':
      label = 'Retiré';
      bgClass = 'bg-slate-100 text-slate-800 border-slate-300';
      Icon = FileCheck;
      break;
    case 'EN_ATTENTE':
      label = 'En attente';
      bgClass = 'bg-slate-50 text-slate-700 border-slate-200';
      Icon = Clock;
      break;
    case 'CONFORME':
      label = 'Conforme';
      bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
      Icon = ShieldCheck;
      break;
    case 'NON_CONFORME':
      label = 'Non conforme';
      bgClass = 'bg-rose-50 text-rose-800 border-rose-200';
      Icon = AlertCircle;
      break;
    default:
      label = statut;
      break;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold',
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${bgClass} ${sizeClasses[size]}`}
    >
      <Icon size={iconSizes[size]} strokeWidth={2} />
      <span>{label}</span>
    </span>
  );
};

