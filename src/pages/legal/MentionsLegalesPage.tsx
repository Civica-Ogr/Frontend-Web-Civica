import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ArrowLeft, Building2, Code2, Server, Mail } from 'lucide-react';

const Block: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({
  title,
  icon,
  children,
}) => (
  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
    <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center gap-2">
      <span className="text-blue-900">{icon}</span>
      <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">{title}</h2>
    </div>
    <div className="px-5 py-4 text-sm text-slate-600 leading-relaxed space-y-1.5">{children}</div>
  </div>
);

export const MentionsLegalesPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 sm:px-6 space-y-8">
      {/* En-tête */}
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-900 transition-colors">
          <ArrowLeft size={14} /> Retour à l'accueil
        </Link>
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 shrink-0 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center">
            <Scale size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Mentions Légales</h1>
            <p className="text-xs text-slate-400 mt-1">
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
          <a href="mailto:civika.contact@gmail.com" className="text-blue-900 underline">
            civika.contact@gmail.com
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

      <Block title="Développement & Technologies" icon={<Code2 size={16} />}>
        <p><strong>Architecture :</strong> Application web full-stack</p>
        <div className="mt-2 space-y-2">
          <div>
            <p className="font-semibold text-slate-700 text-xs uppercase tracking-wider mb-1">Backend</p>
            <ul className="list-disc list-inside space-y-0.5 text-xs text-slate-500 ml-2">
              <li>Java 21 — Spring Boot 3.3.5</li>
              <li>Spring Security + JWT (authentification)</li>
              <li>Spring Data JPA / Hibernate (ORM)</li>
              <li>Flyway (migrations de base de données)</li>
              <li>JavaMailSender — SMTP Gmail (notifications)</li>
              <li>Patterns GoF : State, Chain of Responsibility, Adapter</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-700 text-xs uppercase tracking-wider mb-1">Frontend</p>
            <ul className="list-disc list-inside space-y-0.5 text-xs text-slate-500 ml-2">
              <li>React 18 + TypeScript</li>
              <li>Vite 5 (bundler)</li>
              <li>Tailwind CSS 3 (design system)</li>
              <li>React Router v6 (navigation)</li>
              <li>Axios (client HTTP)</li>
              <li>Lucide React (icônes)</li>
            </ul>
          </div>
        </div>
      </Block>

      <Block title="Hébergement & Infrastructure" icon={<Server size={16} />}>
        <p><strong>Base de données :</strong> PostgreSQL 16</p>
        <p><strong>Hébergement (production) :</strong> Render Cloud (render.com)</p>
        <p><strong>Protocole :</strong> HTTPS / TLS 1.3</p>
        <p><strong>Dépôts de code :</strong> GitHub (organisation <code className="bg-slate-100 px-1 rounded text-xs">Civica-Org</code>)</p>
        <p><strong>Branches actives :</strong> <code className="bg-slate-100 px-1 rounded text-xs">dev</code> (développement), <code className="bg-slate-100 px-1 rounded text-xs">main</code> (production)</p>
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
          href="mailto:civika.contact@gmail.com"
          className="inline-block mt-1 text-blue-900 font-semibold underline"
        >
          civika.contact@gmail.com
        </a>
      </Block>

      <p className="text-center text-xs text-slate-400">
        CIVICA &copy; 2026 — INF4027 Génie Logiciel · Université de Yaoundé I ·{' '}
        <span className="font-semibold">Paix — Travail — Patrie</span>
      </p>
    </div>
  );
};

