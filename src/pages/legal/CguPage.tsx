import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';

const Article: React.FC<{ num: number; title: string; children: React.ReactNode }> = ({
  num,
  title,
  children,
}) => (
  <article className="space-y-3 pt-6 first:pt-0">
    <h2 className="text-lg font-black text-slate-900">
      <span className="text-blue-900 mr-2">Art. {num}.</span>
      {title}
    </h2>
    <div className="text-base text-slate-700 leading-relaxed space-y-3 pl-5 border-l-2 border-blue-900/30">
      {children}
    </div>
  </article>
);

export const CguPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 space-y-12">
      {/* En-tête */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-900 transition-colors font-medium">
          <ArrowLeft size={16} /> Retour à l'accueil
        </Link>
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 shrink-0 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center">
            <FileText size={28} />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Conditions Générales d'Utilisation
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Version 1.0 — En vigueur depuis le 14 novembre 2026
            </p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-base text-slate-800 leading-relaxed">
          Les présentes Conditions Générales d'Utilisation (CGU) régissent l'accès et l'utilisation
          de la plateforme <strong>CIVICA</strong>, service public numérique de dématérialisation
          des démarches administratives de la République du Cameroun. L'accès à la plateforme
          implique l'acceptation pleine et entière de ces conditions.
        </div>
      </div>

      {/* Articles */}
      <div className="space-y-8 divide-y divide-slate-100">
        <Article num={1} title="Objet et champ d'application">
          <p>
            CIVICA est une plateforme numérique permettant aux citoyens camerounais de soumettre,
            suivre et gérer leurs demandes de documents administratifs (Carte Nationale d'Identité,
            Acte de Naissance, Casier Judiciaire, etc.) auprès des services de l'État partenaires.
          </p>
          <p>
            Les présentes CGU s'appliquent à tout utilisateur accédant à la plateforme, qu'il soit
            citoyen (demandeur), agent administratif ou visiteur non connecté.
          </p>
        </Article>

        <Article num={2} title="Accès à la plateforme">
          <p>
            L'accès aux fonctionnalités complètes de CIVICA est conditionné à la création d'un
            compte citoyen avec une adresse email valide. La vérification de l'adresse email est
            obligatoire et effectuée par l'envoi d'un code OTP à usage unique.
          </p>
          <p>
            L'utilisateur s'engage à fournir des informations exactes, complètes et à jour
            lors de son inscription. Toute fausse déclaration est susceptible d'entraîner la
            suspension ou la suppression du compte.
          </p>
        </Article>

        <Article num={3} title="Obligations de l'utilisateur citoyen">
          <div>
            <p className="mb-2">L'utilisateur s'engage à :</p>
            <ul className="space-y-1.5">
              {[
                "Ne déposer que des dossiers qui le concernent personnellement",
                "Fournir des pièces justificatives authentiques et non falsifiées",
                "Ne pas tenter de contourner les mécanismes d'authentification",
                "Préserver la confidentialité de ses identifiants de connexion",
                "Signaler immédiatement toute utilisation non autorisée de son compte",
                "Respecter les droits des agents administratifs et ne pas les harceler",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-600 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Article>

        <Article num={4} title="Conduites interdites">
          <div>
            <p className="mb-2">Il est formellement interdit de :</p>
            <ul className="space-y-1.5">
              {[
                "Soumettre des documents falsifiés ou frauduleux",
                "Usurper l'identité d'un autre citoyen ou d'un agent administratif",
                "Tenter de pénétrer les systèmes informatiques de la plateforme",
                "Utiliser des outils automatisés (bots, scripts) pour soumettre des demandes",
                "Diffuser des contenus illicites via la messagerie ou les pièces jointes",
                "Revendre ou céder son compte à un tiers",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <AlertCircle size={14} className="shrink-0 text-rose-500 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-2">
            Toute violation grave de ces interdictions entraîne la suspension immédiate du compte
            et peut faire l'objet d'un signalement aux autorités compétentes conformément à la
            Loi camerounaise n°2010/012 sur la cybercriminalité.
          </p>
        </Article>

        <Article num={5} title="Pièces justificatives et données personnelles">
          <p>
            Les pièces jointes à vos dossiers sont stockées de manière sécurisée et ne sont
            accessibles qu'aux agents habilités du service administratif compétent. Elles ne
            sont jamais partagées à des tiers commerciaux.
          </p>
          <p>
            Pour les détails sur la gestion de vos données personnelles, veuillez consulter
            notre{' '}
            <Link to="/confidentialite" className="text-blue-900 underline font-medium">
              Politique de confidentialité
            </Link>.
          </p>
        </Article>

        <Article num={6} title="Disponibilité du service">
          <p>
            L'équipe CIVICA s'engage à maintenir la plateforme disponible en dehors des
            fenêtres de maintenance planifiées. Ces dernières sont annoncées par email aux
            utilisateurs inscrits avec un préavis d'au moins 24 heures.
          </p>
          <p>
            Des interruptions ponctuelles peuvent survenir pour des raisons techniques
            indépendantes de notre volonté. CIVICA ne saurait être tenu responsable
            des conséquences de telles interruptions.
          </p>
        </Article>

        <Article num={7} title="Suspension et résiliation de compte">
          <p>
            L'équipe CIVICA se réserve le droit de suspendre ou supprimer tout compte en cas
            de violation des présentes CGU, sans préavis et sans indemnité.
          </p>
          <p>
            L'utilisateur peut demander la suppression de son compte à tout moment en écrivant à{' '}
            <a href="mailto:civica.contacts@gmail.com" className="text-blue-900 underline">
              civica.contacts@gmail.com
            </a>.
            Les dossiers en cours d'instruction au moment de la suppression seront archivés
            conformément aux obligations légales.
          </p>
        </Article>

        <Article num={8} title="Limitation de responsabilité">
          <p>
            CIVICA est un outil d'aide à la constitution et au suivi des dossiers. Les décisions
            finales d'acceptation, de rejet ou de délai de traitement relèvent exclusivement
            de la compétence des services administratifs partenaires. CIVICA n'intervient pas
            dans ces décisions et ne peut en être tenu responsable.
          </p>
        </Article>

        <Article num={9} title="Modification des CGU">
          <p>
            Les présentes CGU peuvent être modifiées à tout moment. Les modifications entrent
            en vigueur dès leur publication sur la plateforme. Les utilisateurs sont informés
            par email de toute modification substantielle. La poursuite de l'utilisation de la
            plateforme après notification vaut acceptation des nouvelles conditions.
          </p>
        </Article>

        <Article num={10} title="Droit applicable et juridiction">
          <p>
            Les présentes CGU sont soumises au droit camerounais. Tout litige relatif à leur
            interprétation ou à leur exécution sera de la compétence exclusive des tribunaux
            de Yaoundé, République du Cameroun.
          </p>
        </Article>
      </div>

      <div className="border-t border-slate-200 pt-6 flex flex-wrap gap-4 justify-between items-center text-sm text-slate-500">
        <span>CIVICA CGU v1.0 — 14 novembre 2026</span>
        <div className="flex gap-5">
          <Link to="/confidentialite" className="hover:text-blue-900 transition-colors underline font-medium">Confidentialité</Link>
          <Link to="/mentions-legales" className="hover:text-blue-900 transition-colors underline font-medium">Mentions légales</Link>
          <Link to="/support" className="hover:text-blue-900 transition-colors underline font-medium">Support</Link>
        </div>
      </div>
    </div>
  );
};

