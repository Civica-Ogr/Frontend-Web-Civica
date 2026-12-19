import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Mail, MessageCircle, Download } from 'lucide-react';

const AndroidLogoIcon: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    {/* Antennes */}
    <path
      d="M9.4 4.7L8.1 2.4M14.6 4.7L15.9 2.4"
      stroke="#3DDC84"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    {/* Tête */}
    <path d="M6.8 9.2A5.2 5.2 0 0 1 17.2 9.2Z" fill="#3DDC84" />
    {/* Yeux */}
    <circle cx="9.8" cy="7.0" r="0.65" fill="#073042" />
    <circle cx="14.2" cy="7.0" r="0.65" fill="#073042" />
    {/* Corps */}
    <path
      d="M6.8 10.1H17.2V16.9A1.5 1.5 0 0 1 15.7 18.4H8.3A1.5 1.5 0 0 1 6.8 16.9Z"
      fill="#3DDC84"
    />
    {/* Bras */}
    <rect x="3.9" y="10.1" width="2.1" height="5.8" rx="1.05" fill="#3DDC84" />
    <rect x="18.0" y="10.1" width="2.1" height="5.8" rx="1.05" fill="#3DDC84" />
    {/* Jambes */}
    <rect x="8.7" y="17.5" width="2.1" height="4.4" rx="1.05" fill="#3DDC84" />
    <rect x="13.2" y="17.5" width="2.1" height="4.4" rx="1.05" fill="#3DDC84" />
  </svg>
);

export const Footer: React.FC = () => {
  const annee = new Date().getFullYear();
  const apkDownloadUrl =
    (import.meta.env.VITE_ANDROID_APK_URL as string | undefined)?.trim() ||
    '/downloads/civica-citoyen.apk';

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
            <div className="pt-2">
              <a
                href={apkDownloadUrl}
                download="Civica-Citoyen.apk"
                type="application/vnd.android.package-archive"
                aria-label="Télécharger l'application mobile Android CIVICA pour les citoyens (fichier APK)"
                className="inline-flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 text-white transition-colors shadow-sm"
              >
                <span className="w-8 h-8 rounded-md bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <AndroidLogoIcon size={22} />
                </span>
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold flex items-center gap-1.5">
                    <span>Application Android</span>
                    <Download size={12} className="shrink-0" />
                  </div>
                  <div className="text-[10px] text-blue-100">
                    Télécharger l&apos;APK Citoyen (~44 Mo)
                  </div>
                </div>
              </a>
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
