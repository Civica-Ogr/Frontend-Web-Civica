import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteSeoMeta {
  title: string;
  description: string;
  robots?: string;
}

const SITE_ORIGIN = 'https://web.civica.nb-mind.com';

const ROUTE_SEO_MAP: Record<string, RouteSeoMeta> = {
  '/': {
    title: 'CIVICA — Portail des démarches administratives au Cameroun',
    description:
      "Déposez vos démarches administratives au Cameroun (CNI DGSN, Acte de Naissance, Casier Judiciaire B3), vérifiez vos pièces avec Civica IA et suivez votre dossier en temps réel.",
  },
  '/suivi': {
    title: 'Suivi de dossier en temps réel | CIVICA Cameroun',
    description:
      "Consultez instantanément l'état d'avancement de votre dossier administratif au Cameroun grâce à votre numéro de suivi unique CIVICA.",
  },
  '/deposer': {
    title: 'Déposer un dossier administratif en ligne | CIVICA',
    description:
      'Soumettez votre demande de CNI biométrique, Acte de Naissance ou Casier Judiciaire B3 en ligne avec vérification préalable des pièces justificatives.',
  },
  '/support': {
    title: "Centre d'aide, FAQ et Support | CIVICA",
    description:
      "Questions fréquentes, délais indicatifs et assistance citoyenne de la plateforme CIVICA (civica.contacts@gmail.com).",
  },
  '/mentions-legales': {
    title: 'Mentions légales | CIVICA',
    description:
      "Informations légales, éditeur académique (INF4027 — Université de Yaoundé I), hébergement et cadre juridique camerounais de CIVICA.",
  },
  '/confidentialite': {
    title: 'Politique de confidentialité | CIVICA',
    description:
      'Protection des données personnelles, sécurité JWT/TLS et droits des usagers sur la plateforme administrative CIVICA.',
  },
  '/cgu': {
    title: "Conditions Générales d'Utilisation | CIVICA",
    description:
      "Conditions générales d'utilisation de la plateforme de suivi et de dépôt des démarches administratives CIVICA.",
  },
  '/cookies': {
    title: 'Gestion des cookies et stockage session | CIVICA',
    description:
      'Transparence sur les stockages techniques strictement nécessaires utilisés par le portail citoyen CIVICA.',
  },
  '/login': {
    title: 'Connexion espace citoyen & administration | CIVICA',
    description:
      'Connectez-vous à votre espace CIVICA pour déposer, payer et suivre vos dossiers administratifs en ligne.',
    robots: 'noindex, follow',
  },
  '/register': {
    title: 'Créer un compte citoyen | CIVICA',
    description:
      'Inscrivez-vous sur CIVICA pour déposer vos demandes administratives et recevoir vos notifications en temps réel.',
    robots: 'noindex, follow',
  },
};

const PRIVATE_PREFIXES = ['/agent', '/responsable', '/admin', '/parametres', '/mes-dossiers', '/verify-email'];

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const RouteSeoManager: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const isPrivate = PRIVATE_PREFIXES.some((prefix) => cleanPath.startsWith(prefix));
    const meta: RouteSeoMeta = ROUTE_SEO_MAP[cleanPath] ?? {
      title: isPrivate
        ? 'Espace privé | CIVICA'
        : 'CIVICA — Portail des démarches administratives au Cameroun',
      description:
        "Plateforme numérique citoyenne et institutionnelle de suivi des démarches administratives au Cameroun.",
      robots: isPrivate ? 'noindex, nofollow' : 'index, follow',
    };

    const robotsValue =
      meta.robots ?? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
    const canonicalUrl = `${SITE_ORIGIN}${cleanPath}`;

    document.title = meta.title;
    upsertMeta('meta[name="description"]', { name: 'description' }, meta.description);
    upsertMeta('meta[name="robots"]', { name: 'robots' }, robotsValue);
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, meta.title);
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, meta.description);
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [pathname]);

  return null;
};

