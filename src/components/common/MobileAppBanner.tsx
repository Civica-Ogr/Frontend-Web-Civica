import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, Clock, X } from 'lucide-react';
import { ANDROID_APK_DOWNLOAD_URL, AndroidLogoIcon } from './AndroidLogoIcon';

const STORAGE_KEY = 'civica_mobile_banner_pref';
const SNOOZE_MS = 24 * 60 * 60 * 1000; // 24 heures pour "Plus tard"

function shouldShowInitially(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return true;
    if (raw === 'dismissed') return false;
    const snoozeUntil = Number(raw);
    if (Number.isFinite(snoozeUntil) && Date.now() < snoozeUntil) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

/**
 * Bannière compacte et non bloquante en haut de l'application invitant les
 * citoyens à télécharger l'APK Android, avec options « Plus tard » et « Fermer ».
 */
export const MobileAppBanner: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(shouldShowInitially);
  const location = useLocation();

  // Masquer sur les tableaux de bord internes (l'app mobile est réservée aux citoyens)
  const isStaffWorkspace =
    location.pathname.startsWith('/agent') ||
    location.pathname.startsWith('/responsable') ||
    location.pathname.startsWith('/admin');

  if (!visible || isStaffWorkspace) {
    return null;
  }

  const handleLater = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(Date.now() + SNOOZE_MS));
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
    setVisible(false);
  };

  const handleDismiss = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'dismissed');
    } catch {
      // Ignore storage failures
    }
    setVisible(false);
  };

  return (
    <aside
      aria-label="Téléchargement de l'application mobile Android CIVICA"
      className="relative z-50 bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white border-b border-blue-800/70 civica-enter-up"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
        {/* Icône Android couleur + message court */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
            <AndroidLogoIcon size={21} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white leading-tight flex flex-wrap items-center gap-1.5">
              <span>CIVICA Mobile pour Citoyens (Android)</span>
              <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/30 text-[10px] font-semibold text-emerald-200">
                APK · ~44 Mo
              </span>
            </p>
            <p className="text-[11px] text-blue-100/80 truncate">
              Déposez vos dossiers, joignez vos pièces et suivez vos démarches directement sur votre téléphone.
            </p>
          </div>
        </div>

        {/* Actions : Télécharger / Plus tard / Fermer */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          <a
            href={ANDROID_APK_DOWNLOAD_URL}
            download="Civica-Citoyen.apk"
            type="application/vnd.android.package-archive"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
          >
            <Download size={13} />
            <span>Télécharger</span>
          </a>

          <button
            type="button"
            onClick={handleLater}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-blue-100 hover:text-white text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300"
          >
            <Clock size={12} />
            <span>Plus tard</span>
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Fermer et ne plus afficher"
            title="Fermer"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 text-[11px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300"
          >
            <X size={14} />
            <span className="hidden sm:inline">Fermer</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
