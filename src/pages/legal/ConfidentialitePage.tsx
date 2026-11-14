import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Eye, Database, AlertCircle, ArrowLeft } from 'lucide-react';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="text-lg font-black text-blue-900 border-l-4 border-blue-900 pl-3">{title}</h2>
    <div className="text-sm text-slate-600 leading-relaxed space-y-2">{children}</div>
  </section>
);

export const ConfidentialitePage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 sm:px-6 space-y-10">
      {/* En-tête */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-900 transition-colors">
          <ArrowLeft size={14} /> Retour à l'accueil
        </Link>
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 shrink-0 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Politique de Confidentialité
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Dernière mise à jour : 14 novembre 2026 — Version 1.0
            </p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800 leading-relaxed">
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
          Contact : <a href="mailto:civika.contact@gmail.com" className="text-blue-900 underline font-medium">civika.contact@gmail.com</a>
        </p>
      </Section>

      <Section title="2. Données collectées">
        <p>Lors de l'inscription et de l'utilisation de CIVICA, nous collectons :</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li><strong>Données d'identité :</strong> nom, prénom, adresse email, numéro de téléphone</li>
          <li><strong>Données d'authentification :</strong> mot de passe haché (bcrypt), code OTP de vérification</li>
          <li><strong>Données de dossier :</strong> nature des démarches, pièces justificatives téléversées, historique d'instruction</li>
          <li><strong>Données de connexion :</strong> adresse IP, User-Agent, horodatage de connexion</li>
          <li><strong>Cookies techniques :</strong> token d'authentification JWT stocké localement (localStorage)</li>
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
          <table className="w-full text-xs border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="text-left px-4 py-2 font-semibold">Type de données</th>
                <th className="text-left px-4 py-2 font-semibold">Durée de conservation</th>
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
                  <td className="px-4 py-2 text-slate-700">{type}</td>
                  <td className="px-4 py-2 text-slate-600">{durée}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="6. Sécurité des données">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { icon: Lock, label: 'Chiffrement des mots de passe', desc: 'Algorithme BCrypt avec sel aléatoire' },
            { icon: ShieldCheck, label: 'Authentification JWT', desc: 'Tokens signés HS256, expiration 24h' },
            { icon: Eye, label: 'Alertes de connexion', desc: 'Email automatique à chaque connexion' },
            { icon: Database, label: 'Stockage sécurisé', desc: 'Base PostgreSQL sur serveur privé' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="bg-slate-50 rounded-xl p-3 flex items-start gap-2.5">
              <Icon size={15} className="text-blue-900 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-800">{label}</p>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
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
          <a href="mailto:civika.contact@gmail.com" className="text-blue-900 underline font-medium">
            civika.contact@gmail.com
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

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle size={16} className="shrink-0 text-amber-700 mt-0.5" />
        <p className="text-xs text-amber-800 leading-relaxed">
          Cette politique de confidentialité est susceptible d'être mise à jour. En cas de modification
          substantielle, les utilisateurs seront informés par email. La date de dernière mise à jour
          est toujours indiquée en en-tête de ce document.
        </p>
      </div>
    </div>
  );
};

