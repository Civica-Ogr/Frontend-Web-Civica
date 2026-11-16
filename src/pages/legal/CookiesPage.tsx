import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ArrowLeft, ShieldCheck, ToggleLeft, ToggleRight, Info } from 'lucide-react';

interface CookieToggleProps {
  label: string;
  description: string;
  forced?: boolean;
  defaultOn?: boolean;
}

const CookieToggle: React.FC<CookieToggleProps> = ({
  label,
  description,
  forced = false,
  defaultOn = false,
}) => {
  const [enabled, setEnabled] = useState(defaultOn || forced);

  return (
    <div className="flex items-start justify-between gap-4 py-5 border-b border-slate-100 last:border-0">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-slate-800">{label}</span>
          {forced && (
            <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
              Obligatoire
            </span>
          )}
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
      </div>
      <button
        onClick={() => !forced && setEnabled(!enabled)}
        disabled={forced}
        className="shrink-0 mt-1"
        aria-label={`${enabled ? 'Désactiver' : 'Activer'} les cookies ${label}`}
      >
        {enabled ? (
          <ToggleRight size={32} className={forced ? 'text-slate-400' : 'text-blue-900'} />
        ) : (
          <ToggleLeft size={32} className="text-slate-300" />
        )}
      </button>
    </div>
  );
};

const COOKIE_CATEGORIES = [
  {
    id: 'essential',
    title: 'Cookies essentiels au fonctionnement',
    icon: ShieldCheck,
    color: 'text-blue-900',
    bg: 'bg-blue-50',
    items: [
      {
        label: 'Token d\'authentification JWT',
        description:
          'Stocké dans sessionStorage (isolé à votre onglet actif). Contient votre jeton d\'accès signé permettant de maintenir votre session active sur la plateforme CIVICA. Expire automatiquement à la fermeture de l\'onglet ou après 24 heures.',
        forced: true,
        defaultOn: true,
      },
      {
        label: 'Préférences de langue',
        description:
          'Mémorise votre préférence linguistique (français par défaut). Session uniquement.',
        forced: true,
        defaultOn: true,
      },
    ],
  },
  {
    id: 'functional',
    title: 'Cookies fonctionnels',
    icon: Cookie,
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    items: [
      {
        label: 'Mémorisation du formulaire',
        description:
          'Sauvegarde temporairement votre progression dans les formulaires de dépôt de dossier pour éviter la perte de données en cas de rechargement accidentel de la page.',
        forced: false,
        defaultOn: true,
      },
      {
        label: 'Dernière démarche consultée',
        description:
          'Mémorise la dernière démarche administrative que vous avez consultée pour faciliter la navigation lors de votre prochaine visite.',
        forced: false,
        defaultOn: false,
      },
    ],
  },
  {
    id: 'analytics',
    title: 'Cookies analytiques',
    icon: Info,
    color: 'text-slate-600',
    bg: 'bg-slate-50',
    items: [
      {
        label: 'Statistiques d\'usage anonymisées',
        description:
          'Collecte des données agrégées et anonymisées sur les pages visitées et les fonctionnalités utilisées, afin d\'améliorer l\'expérience de la plateforme. Aucune donnée personnelle identifiable n\'est collectée.',
        forced: false,
        defaultOn: false,
      },
    ],
  },
];

export const CookiesPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 space-y-12">
      {/* En-tête */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-900 transition-colors font-medium">
          <ArrowLeft size={16} /> Retour à l'accueil
        </Link>
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 shrink-0 bg-amber-50 text-amber-700 rounded-2xl flex items-center justify-center">
            <Cookie size={28} />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Gestion des Cookies
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Dernière mise à jour : 14 novembre 2026
            </p>
          </div>
        </div>
      </div>

      {/* Introduction */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-base text-slate-800 leading-relaxed space-y-3">
        <p>
          La plateforme CIVICA utilise des cookies et technologies similaires (sessionStorage)
          pour assurer son bon fonctionnement, mémoriser vos préférences et améliorer votre
          expérience utilisateur.
        </p>
        <p>
          Contrairement à de nombreux sites commerciaux, <strong>CIVICA n'utilise aucun
          cookie publicitaire ou de suivi tiers</strong>. Vos données restent sur nos
          serveurs sécurisés et ne sont jamais vendues.
        </p>
      </div>

      {/* Qu'est-ce qu'un cookie */}
      <div className="space-y-3">
        <h2 className="text-xl font-black text-slate-900">Qu'est-ce qu'un cookie ?</h2>
        <p className="text-base text-slate-700 leading-relaxed">
          Un cookie est un petit fichier de données stocké par votre navigateur sur votre
          appareil lorsque vous visitez un site web. Il permet au site de mémoriser des
          informations sur votre visite pour améliorer votre expérience.
        </p>
        <p className="text-base text-slate-700 leading-relaxed">
          CIVICA utilise principalement le <strong>sessionStorage</strong> de votre navigateur
          (stockage isolé par onglet) pour stocker votre token d'authentification JWT
          de manière sécurisée côté client.
        </p>
      </div>

      {/* Catégories et toggles */}
      <div className="space-y-6">
        <h2 className="text-xl font-black text-slate-900">Gérez vos préférences</h2>

        {COOKIE_CATEGORIES.map(({ id, title, icon: Icon, color, bg, items }) => (
          <div key={id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className={`${bg} border-b border-slate-200 px-6 py-4 flex items-center gap-3`}>
              <Icon size={18} className={color} />
              <h3 className={`text-base font-bold ${color}`}>{title}</h3>
            </div>
            <div className="px-6">
              {items.map((item) => (
                <CookieToggle key={item.label} {...item} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Comment refuser */}
      <div className="space-y-3">
        <h2 className="text-xl font-black text-slate-900">Refuser ou supprimer les cookies</h2>
        <p className="text-base text-slate-700 leading-relaxed">
          Vous pouvez à tout moment refuser les cookies non essentiels via les toggles
          ci-dessus. Vous pouvez également effacer manuellement les données stockées en
          utilisant les outils de développement de votre navigateur :
        </p>
        <ul className="text-base text-slate-700 space-y-2 ml-5 list-disc">
          <li><strong>Chrome/Chromium :</strong> F12 → Application → Local Storage → civica</li>
          <li><strong>Firefox :</strong> F12 → Stockage → Stockage local → civica</li>
          <li><strong>Safari :</strong> Préférences → Confidentialité → Gérer les données de sites</li>
        </ul>
        <p className="text-sm text-slate-500">
          Attention : supprimer le token JWT vous déconnectera immédiatement de la plateforme.
        </p>
      </div>

      {/* Liens légaux */}
      <div className="border-t border-slate-200 pt-6 flex flex-wrap gap-4 justify-between items-center text-sm text-slate-500">
        <span>CIVICA Politique Cookies v1.0 — 14 novembre 2026</span>
        <div className="flex gap-5">
          <Link to="/confidentialite" className="hover:text-blue-900 transition-colors underline font-medium">Confidentialité</Link>
          <Link to="/cgu" className="hover:text-blue-900 transition-colors underline font-medium">CGU</Link>
          <Link to="/support" className="hover:text-blue-900 transition-colors underline font-medium">Support</Link>
        </div>
      </div>
    </div>
  );
};

