import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Mail, MessageCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  const annee = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Bloc 1 : Identité */}
          <div className="space-y-3 lg:col-span-1">
            <div className="flex items-center space-x-2">
              <img src="/civica-logo-mark.svg" alt="Civica" className="h-6 w-6" />
              <span className="text-lg font-bold text-white tracking-tight">CIVICA</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Plateforme nationale de dématérialisation et de suivi transparent des démarches
              administratives de la République du Cameroun.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
              <Shield size={13} />
              <span>Système sécurisé et chiffré</span>
            </div>
          </div>

          {/* Bloc 2 : Services Partenaires */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Services Partenaires
            </h4>
            <ul className="text-xs text-slate-400 space-y-2 leading-relaxed">
              <li>
                <a
                  href="https://www.dgsn.cm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors underline underline-offset-2 decoration-slate-600 hover:decoration-slate-300"
                >
                  Délégation Générale à la Sûreté Nationale
                </a>
              </li>
              <li>
                <a
                  href="https://portail.etatcivil.cm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors underline underline-offset-2 decoration-slate-600 hover:decoration-slate-300"
                >
                  Bureaux d'État Civil des Communes (BUNEC)
                </a>
              </li>
              <li>
                <a
                  href="https://www.minjustice.cm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors underline underline-offset-2 decoration-slate-600 hover:decoration-slate-300"
                >
                  Greffe des Tribunaux (Casier Judiciaire)
                </a>
              </li>
              <li className="text-slate-500">Ministère de l'Administration Territoriale</li>
            </ul>
          </div>

          {/* Bloc 3 : Contact */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Nous Contacter
            </h4>
            <ul className="text-xs text-slate-400 space-y-3">
              <li>
                <a
                  href="mailto:civica.contacts@gmail.com"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail size={13} className="shrink-0 text-blue-400" />
                  <span>civica.contacts@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/237696731837"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <MessageCircle size={13} className="shrink-0 text-emerald-400" />
                  <span>+237 6 96 73 18 37</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/237672601311"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <MessageCircle size={13} className="shrink-0 text-emerald-400" />
                  <span>+237 6 72 60 13 11</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Bloc 4 : Liens légaux & support */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Informations Légales
            </h4>
            <ul className="text-xs space-y-2">
              <li>
                <Link to="/support" className="text-slate-400 hover:text-white transition-colors">
                  Centre d'aide et support
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="text-slate-400 hover:text-white transition-colors">
                  Politique de confidentialité
                </Link>
              </li>
              <li>
                <Link to="/mentions-legales" className="text-slate-400 hover:text-white transition-colors">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link to="/cgu" className="text-slate-400 hover:text-white transition-colors">
                  Conditions générales d'utilisation
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="text-slate-400 hover:text-white transition-colors">
                  Gestion des cookies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Barre de bas de page */}
        <div className="pt-8 mt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-slate-600">
          <span>
            &copy; {annee} CIVICA &mdash; INF4027 Génie Logiciel &middot; Master 1 Informatique &middot; Université de Yaoundé I
          </span>
          <span className="font-medium text-slate-500 tracking-widest uppercase text-[10px]">
            Paix &mdash; Travail &mdash; Patrie
          </span>
        </div>
      </div>
    </footer>
  );
};
