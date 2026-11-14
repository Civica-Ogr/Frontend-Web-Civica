import React from 'react';
import { Shield } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Bloc 1 : Identité */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <img src="/civica-logo-mark.svg" alt="Civica" className="h-6 w-6" />
              <span className="text-lg font-bold text-white tracking-tight">CIVICA</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Plateforme nationale de dématérialisation et de suivi transparent des démarches administratives
              de la République du Cameroun.
            </p>
          </div>

          {/* Bloc 2 : Services Partenaires */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Services Administratifs
            </h4>
            <ul className="text-xs text-slate-400 space-y-1.5">
              <li>Délégation Générale à la Sûreté Nationale (DGSN)</li>
              <li>Bureaux d'État Civil des Communes</li>
              <li>Greffe des Tribunaux de Première Instance (Casier Judiciaire)</li>
            </ul>
          </div>

          {/* Bloc 3 : Sécurité & Mentions */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Conformité & Sécurité
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Authentification cryptographique JWT, chiffrement des pièces justificatives et traçabilité
              horodatée de chaque instruction.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
              <Shield size={14} />
              <span>Système homologué et sécurisé</span>
            </div>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-slate-800 text-center text-[11px] text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>CIVICA 2026 — INF4027 Génie Logiciel · Master 1 Informatique · Université de Yaoundé I</span>
          <span>Paix — Travail — Patrie</span>
        </div>
      </div>
    </footer>
  );
};
