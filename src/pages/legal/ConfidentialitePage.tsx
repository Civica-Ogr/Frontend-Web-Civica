import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Eye, Database, AlertCircle, ArrowLeft } from 'lucide-react';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-4">
    <h2 className="text-xl font-black text-blue-900 border-l-4 border-blue-900 pl-3">{title}</h2>
    <div className="text-base text-slate-700 leading-relaxed space-y-3">{children}</div>
  </section>
);

export const ConfidentialitePage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 space-y-12">
      {/* En-tête */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-900 transition-colors font-medium">
          <ArrowLeft size={16} /> Retour à l'accueil
        </Link>
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 shrink-0 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Politique de Confidentialité
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Dernière mise à jour : 14 novembre 2026 — Version 1.0
            </p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 text-base text-blue-900 leading-relaxed">
          La présente politique décrit la manière dont la plateforme <strong>CIVICA</strong>
          collecte, utilise, stocke et protège les données personnelles des citoyens
          de la République du Cameroun dans le cadre de la dématérialisation des démarches administratives.
        </div>
      </div>

      {/* Sections */}
      <Section title="1. Responsable du traitement">
        <p>
          Le responsable du traitement des données personnelles est l'équipe projet <strong>CIVICA</strong>,
          développée dans le cadre du cours <em>INF4027 — Génie Logiciel</em>, Master 1 Informatique,
          Université de Yaoundé I, République du Cameroun.
        </p>
        <p>
          Contact : <a href="mailto:civica.contacts@gmail.com" className="text-blue-900 underline font-medium">civica.contacts@gmail.com</a>
        </p>
      </Section>

      <Section title="2. Données collectées">
        <p>Lors de l'inscription et de l'utilisation de CIVICA, nous collectons :</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li><strong>Données d'identité :</strong> nom, prénom, adresse email, numéro de téléphone</li>
          <li><strong>Données d'authentification :</strong> mot de passe haché (bcrypt), code OTP de vérification</li>
          <li><strong>Données de dossier :</strong> nature des démarches, pièces justificatives téléversées, historique d'instruction</li>
          <li><strong>Données de connexion :</strong> adresse IP, User-Agent, horodatage de connexion</li>
          <li><strong>Cookies techniques :</strong> token d'authentification JWT stocké par session d'onglet (sessionStorage)</li>
        </ul>
      </Section>

      <Section title="3. Finalités du traitement">
        <p>Vos données sont utilisées exclusivement pour :</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Créer et gérer votre espace citoyen sécurisé</li>
          <li>Vérifier votre identité et prévenir les usurpations</li>
          <li>Transmettre vos dossiers aux services administratifs compétents</li>
          <li>Vous notifier des mises à jour de statut de vos démarches (email)</li>
          <li>Alerter de toute connexion à votre compte (email de sécurité)</li>
          <li>Améliorer la plateforme (statistiques d'usage anonymisées)</li>
        </ul>
      </Section>

      <Section title="4. Base légale">
        <p>
          Le traitement est fondé sur <strong>l'exécution d'une mission d'intérêt public</strong>
          et le <strong>consentement explicite</strong> de l'utilisateur lors de l'inscription.
          Il est conforme à la <em>Loi camerounaise n°2010/012 du 21 décembre 2010</em>
          relative à la cybersécurité et à la cybercriminalité, et aux obligations de protection
          des données personnelles en vigueur en République du Cameroun.
        </p>
      </Section>

      <Section title="5. Conservation des données">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <thead className="bg-slate-100 text-slate-800">
              <tr>
                <th className="text-left px-5 py-3 font-bold">Type de données</th>
                <th className="text-left px-5 py-3 font-bold">Durée de conservation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ['Données de compte citoyen', "Durée d'activité du compte + 3 ans"],
                ['Dossiers et pièces justificatives', '5 ans après clôture du dossier'],
                ['Historique d\'instruction', 'Illimité (archivage légal)'],
                ['Codes OTP non utilisés', '15 minutes puis suppression automatique'],
                ['Logs de connexion', '12 mois glissants'],
              ].map(([type, durée]) => (
                <tr key={type} className="bg-white">
                  <td className="px-5 py-3 font-medium text-slate-800">{type}</td>
                  <td className="px-5 py-3 text-slate-600">{durée}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="6. Sécurité et garantie de protection des données">
        <p className="text-base text-slate-700 leading-relaxed mb-4">
          La plateforme CIVICA met en œuvre une politique de sécurité rigoureuse dite de « défense en profondeur »
          afin de garantir la confidentialité, l'intégrité et la disponibilité des données et pièces d'identité
          transmises par les citoyens camerounais. Notre architecture technique repose sur plusieurs couches
          de protection éprouvées :
        </p>

        <div className="space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-blue-100 text-blue-900 rounded-xl flex items-center justify-center shrink-0">
                <Lock size={18} />
              </div>
              <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">
                1. Hachage cryptographique et étanchéité des mots de passe (BCrypt)
              </h3>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed pl-12">
              Aucun mot de passe n'est jamais stocké en clair sur nos serveurs. Dès votre inscription, votre mot de passe
              est transformé à l'aide de l'algorithme cryptographique <strong>BCrypt</strong>, intégrant un sel aléatoire
              généré dynamiquement et un facteur de coût élevé. Ce procédé mathématique à sens unique rend toute tentative
              de rétro-ingénierie, d'attaque par dictionnaire ou par tables arc-en-ciel (rainbow tables) techniquement
              impossible, même pour les administrateurs du système.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-blue-100 text-blue-900 rounded-xl flex items-center justify-center shrink-0">
                <ShieldCheck size={18} />
              </div>
              <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">
                2. Authentification par jetons sécurisés (JSON Web Token — JWT)
              </h3>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed pl-12">
              La communication entre votre navigateur et l'API CIVICA est protégée par des jetons <strong>JWT signés
              numériquement via HMAC-SHA256</strong> avec une clé secrète serveur hautement sécurisée. Chaque jeton intègre
              une durée de validité stricte de <strong>24 heures</strong>, limitant drastiquement tout risque d'usurpation
              en cas de compromission d'un terminal. Toute altération même minime du jeton côté client provoque sa révocation
              immédiate et automatique par la passerelle de sécurité Spring Security.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-blue-100 text-blue-900 rounded-xl flex items-center justify-center shrink-0">
                <Eye size={18} />
              </div>
              <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">
                3. Surveillance proactive et alertes de connexion en temps réel
              </h3>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed pl-12">
              Afin de vous prémunir contre tout accès non sollicité, CIVICA dispose d'un système d'alerte automatisé.
              À chaque ouverture de session réussie, une notification de sécurité asynchrone est immédiatement expédiée à votre
              adresse email. Ce message détaille <strong>l'horodatage précis, l'adresse IP de provenance et l'environnement
              technique (navigateur, système d'exploitation)</strong> utilisé. En cas d'activité inhabituelle, vous êtes alerté
              en temps réel pour agir sans délai.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-blue-100 text-blue-900 rounded-xl flex items-center justify-center shrink-0">
                <Database size={18} />
              </div>
              <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">
                4. Cloisonnement et stockage sécurisé (PostgreSQL & Réseau Privé)
              </h3>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed pl-12">
              Toutes les données structurées des citoyens et l'historique d'audit des démarches sont centralisés au sein d'une
              base relationnelle <strong>PostgreSQL</strong> déployée sur un réseau privé isolé, sans exposition directe à Internet.
              L'accès aux données obéit au principe du moindre privilège (Role-Based Access Control - RBAC). Les pièces justificatives
              numérisées (extraits d'acte de naissance, certificats) sont stockées dans un répertoire chiffré dont la consultation
              est strictement restreinte aux seuls officiers et agents instructeurs habilités des administrations concernées (DGSN,
              BUNEC, Greffes).
            </p>
          </div>
        </div>

        <div className="mt-4 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3.5">
          <ShieldCheck size={20} className="shrink-0 text-emerald-700 mt-0.5" />
          <p className="text-sm text-emerald-900 leading-relaxed">
            <strong>Garantie de non-exploitation commerciale :</strong> Vos documents d'identité, coordonnées et requêtes
            administratives ne font l'objet d'aucun profilage, revente ou transfert vers des tiers privés ou régies publicitaires.
            Leur traitement est exclusivement destiné à l'accomplissement des services régaliens de l'État camerounais.
          </p>
        </div>
      </Section>

      <Section title="7. Vos droits">
        <p>Conformément à la réglementation applicable, vous disposez des droits suivants :</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li><strong>Droit d'accès</strong> : obtenir une copie de vos données personnelles</li>
          <li><strong>Droit de rectification</strong> : corriger des données inexactes</li>
          <li><strong>Droit à l'effacement</strong> : demander la suppression de votre compte</li>
          <li><strong>Droit à la portabilité</strong> : recevoir vos données dans un format structuré</li>
          <li><strong>Droit d'opposition</strong> : vous opposer à certains traitements</li>
        </ul>
        <p>
          Pour exercer ces droits, contactez-nous à{' '}
          <a href="mailto:civica.contacts@gmail.com" className="text-blue-900 underline font-medium">
            civica.contacts@gmail.com
          </a>.
        </p>
      </Section>

      <Section title="8. Partage des données">
        <p>
          Vos données ne sont jamais vendues ni partagées à des fins commerciales.
          Elles sont transmises uniquement aux <strong>services administratifs partenaires</strong>
          (DGSN, BUNEC, Greffe des Tribunaux) dans le strict cadre du traitement de vos dossiers,
          et uniquement aux agents habilités désignés par lesdits services.
        </p>
      </Section>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3.5">
        <AlertCircle size={20} className="shrink-0 text-amber-700 mt-0.5" />
        <p className="text-sm text-amber-900 leading-relaxed">
          Cette politique de confidentialité est susceptible d'être mise à jour. En cas de modification
          substantielle, les utilisateurs seront informés par email. La date de dernière mise à jour
          est toujours indiquée en en-tête de ce document.
        </p>
      </div>
    </div>
  );
};

