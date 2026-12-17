import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ArrowLeft, Building2, Server, Mail } from 'lucide-react';

const Block: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({
  title,
  icon,
  children,
}) => (
  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
    <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center gap-3">
      <span className="text-blue-900">{icon}</span>
      <h2 className="text-base font-bold text-slate-800 uppercase tracking-wider">{title}</h2>
    </div>
    <div className="px-6 py-5 text-base text-slate-700 leading-relaxed space-y-3">{children}</div>
  </div>
);

export const MentionsLegalesPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 space-y-10">
      {/* En-tête */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-900 transition-colors font-medium">
          <ArrowLeft size={16} /> Retour à l'accueil
        </Link>
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 shrink-0 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center">
            <Scale size={28} />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Mentions Légales</h1>
            <p className="text-sm text-slate-500 mt-1">
              Conformément aux obligations légales applicables en République du Cameroun
            </p>
          </div>
        </div>
      </div>

      {/* Blocs */}
      <Block title="Éditeur de la plateforme" icon={<Building2 size={16} />}>
        <p><strong>Dénomination :</strong> CIVICA — Plateforme de Dématérialisation des Démarches Administratives</p>
        <p><strong>Statut :</strong> Projet académique — INF4027 Génie Logiciel · Master 1 Informatique</p>
        <p><strong>Institution :</strong> Université de Yaoundé I, République du Cameroun</p>
        <p><strong>Année académique :</strong> 2026 – 2027</p>
        <p>
          <strong>Contact :</strong>{' '}
          <a href="mailto:civica.contacts@gmail.com" className="text-blue-900 underline">
            civica.contacts@gmail.com
          </a>
        </p>
        <p>
          <strong>WhatsApp :</strong>{' '}
          <a href="https://wa.me/237696731837" className="text-blue-900 underline" target="_blank" rel="noopener noreferrer">
            +237 6 96 73 18 37
          </a>{' '}
          /{' '}
          <a href="https://wa.me/237672601311" className="text-blue-900 underline" target="_blank" rel="noopener noreferrer">
            +237 6 72 60 13 11
          </a>
        </p>
      </Block>

      <Block title="Hébergement & Infrastructure" icon={<Server size={16} />}>
        <p>
          <strong>Prestataire d'hébergement :</strong> La plateforme CIVICA est hébergée sur une infrastructure Cloud haute disponibilité
          fournie par <em>Render Services, Inc.</em> (525 Brannan St, Suite 300, San Francisco, CA 94107, États-Unis), répondant aux normes
          internationales de sécurité physique et logique des centres de données (certifications SOC 2, ISO 27001).
        </p>
        <p>
          <strong>Sécurité des flux et communications :</strong> L'intégralité des échanges entre les usagers et les serveurs est chiffrée
          de bout en bout par protocole cryptographique <strong>TLS (Transport Layer Security)</strong> avec certificats SSL validés, interdisant
          toute interception ou altération frauduleuse des données sensibles en transit.
        </p>
        <p>
          <strong>Continuité de service et résilience :</strong> L'infrastructure intègre une surveillance automatisée continue 24h/24 et 7j/7,
          un mécanisme de redondance applicative et des sauvegardes quotidiennes chiffrées de la base de données pour assurer la pérennité
          et la traçabilité intégrale des dossiers administratifs déposés par les citoyens.
        </p>
      </Block>

      <Block title="Propriété intellectuelle" icon={<Scale size={16} />}>
        <p>
          L'ensemble des éléments constituant la plateforme CIVICA (code source, design, contenus,
          architecture) est la propriété exclusive de l'équipe projet CIVICA dans le cadre du
          cours INF4027 de l'Université de Yaoundé I.
        </p>
        <p>
          Toute reproduction, représentation, modification, publication ou adaptation de tout ou
          partie des éléments de la plateforme, quel que soit le moyen ou le procédé utilisé,
          est interdite sans autorisation écrite préalable des auteurs.
        </p>
      </Block>

      <Block title="Responsabilité" icon={<Scale size={16} />}>
        <p>
          CIVICA est une plateforme académique à but pédagogique. L'équipe projet ne saurait être
          tenue responsable des décisions administratives prises par les services de l'État suite
          à l'utilisation de la plateforme, ni des délais de traitement relevant de la compétence
          exclusive des administrations partenaires.
        </p>
        <p>
          L'utilisateur reconnaît utiliser la plateforme sous sa propre responsabilité et s'engage
          à fournir des informations exactes et sincères lors du dépôt de ses dossiers.
        </p>
      </Block>

      <Block title="Droit applicable & Juridiction" icon={<Scale size={16} />}>
        <p>
          Les présentes mentions légales sont régies par le droit camerounais,
          notamment la <strong>Loi n°2010/012 du 21 décembre 2010</strong> relative à la
          cybersécurité et à la cybercriminalité, et la <strong>Loi n°2019/021</strong> sur
          le cadre général des technologies numériques au Cameroun.
        </p>
        <p>
          Tout litige relatif à l'utilisation de la plateforme CIVICA sera soumis à la compétence
          des juridictions camerounaises compétentes.
        </p>
      </Block>

      <Block title="Contact" icon={<Mail size={16} />}>
        <p>
          Pour toute question juridique relative à la présente plateforme, vous pouvez nous
          contacter à l'adresse suivante :
        </p>
        <a
          href="mailto:civica.contacts@gmail.com"
          className="inline-block mt-1 text-blue-900 font-semibold underline"
        >
          civica.contacts@gmail.com
        </a>
      </Block>

      <p className="text-center text-sm text-slate-500">
        CIVICA &copy; 2026 — INF4027 Génie Logiciel · Université de Yaoundé I ·{' '}
        <span className="font-semibold text-slate-600">Paix — Travail — Patrie</span>
      </p>
    </div>
  );
};

