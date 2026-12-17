import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  Mail,
  MessageCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  FileText,
  Search,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

const FAQ_ITEMS = [
  {
    question: "Comment déposer une demande de Carte Nationale d'Identité ?",
    answer:
      "Connectez-vous à votre espace citoyen, cliquez sur « Déposer un dossier » puis sélectionnez la démarche « Carte Nationale d'Identité ». Remplissez le formulaire en ligne, joignez les pièces justificatives requises (acte de naissance, certificat de résidence, 2 photos d'identité) et validez. Vous recevrez un numéro de dossier par email pour le suivi.",
  },
  {
    question: "Quels documents puis-je obtenir via CIVICA ?",
    answer:
      "CIVICA vous permet de déposer et suivre vos demandes pour : la Carte Nationale d'Identité (CNI), l'Acte de Naissance (extrait ou copie intégrale), le Casier Judiciaire Bulletin n°3, le Certificat de Résidence, le Passeport biométrique (pré-enrôlement), et d'autres démarches selon les services administratifs partenaires disponibles.",
  },
  {
    question: "Comment suivre l'avancement de mon dossier ?",
    answer:
      "Depuis la page d'accueil, saisissez votre numéro de dossier dans le champ de recherche rapide. Vous pouvez également vous connecter à votre espace citoyen et accéder à « Mes dossiers » pour voir le statut détaillé et l'historique complet de chaque instruction.",
  },
  {
    question: "Mes pièces justificatives sont-elles sécurisées ?",
    answer:
      "Oui. Toutes les pièces téléversées sont stockées de manière chiffrée sur nos serveurs sécurisés. Seuls les agents habilités du service administratif concerné y ont accès. CIVICA utilise le protocole JWT pour l'authentification et TLS/HTTPS pour le chiffrement des données en transit.",
  },
  {
    question: "Que faire si mon code de vérification email n'arrive pas ?",
    answer:
      "Vérifiez d'abord votre dossier « Indésirables » ou « Spam ». Si le code n'est toujours pas reçu après 5 minutes, rendez-vous sur la page de vérification email et cliquez sur « Renvoyer un nouveau code ». Un délai d'attente de 60 secondes s'applique entre chaque renvoi. Contactez-nous si le problème persiste.",
  },
  {
    question: "Puis-je modifier mon dossier après soumission ?",
    answer:
      "Un dossier soumis et en cours d'instruction ne peut plus être modifié directement. Si une pièce est manquante ou erronée, l'agent en charge vous enverra une notification de demande de complément. Vous pourrez alors soumettre les corrections demandées depuis votre espace citoyen.",
  },
  {
    question: "Combien de temps prend le traitement d'une demande ?",
    answer:
      "Les délais varient selon la nature de la démarche et le service compétent. À titre indicatif : CNI entre 2 et 4 semaines, Acte de naissance entre 3 et 10 jours ouvrables, Casier Judiciaire entre 24h et 72h à Yaoundé/Douala, et 1 à 2 semaines en région. Ces délais sont donnés à titre indicatif et peuvent varier.",
  },
  {
    question: "Comment réinitialiser mon mot de passe ?",
    answer:
      "La fonctionnalité de réinitialisation de mot de passe est en cours de déploiement. En attendant, contactez notre support à civica.contacts@gmail.com en indiquant l'adresse email de votre compte. Nous vous guiderons pour sécuriser l'accès à votre espace citoyen.",
  },
];

const FaqItem: React.FC<{ q: string; a: string }> = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left bg-white hover:bg-slate-50 transition-colors"
      >
        <span className="text-base font-bold text-slate-900">{q}</span>
        {open ? (
          <ChevronUp size={18} className="shrink-0 text-blue-900" />
        ) : (
          <ChevronDown size={18} className="shrink-0 text-slate-400" />
        )}
      </button>
      {open && (
        <div className="px-6 pb-6 pt-2 bg-white border-t border-slate-100">
          <p className="text-base text-slate-700 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
};

export const SupportPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 space-y-12">
      {/* En-tête */}
      <div className="text-center space-y-4">
        <div className="h-16 w-16 mx-auto bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center">
          <HelpCircle size={32} />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Centre d'aide et Support
        </h1>
        <p className="text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Trouvez des réponses à vos questions sur l'utilisation de la plateforme CIVICA
          ou contactez notre équipe d'assistance citoyenne.
        </p>
      </div>

      {/* Canaux de contact */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <a
          href="mailto:civica.contacts@gmail.com"
          className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 hover:border-blue-900 hover:shadow-md transition-all group shadow-sm"
        >
          <div className="h-12 w-12 bg-blue-50 text-blue-900 rounded-xl flex items-center justify-center group-hover:bg-blue-900 group-hover:text-white transition-colors">
            <Mail size={22} />
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Email Officiel</p>
            <p className="text-sm font-medium text-slate-600 mt-1">civica.contacts@gmail.com</p>
          </div>
        </a>

        <a
          href="https://wa.me/237696731837"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 hover:border-green-600 hover:shadow-md transition-all group shadow-sm"
        >
          <div className="h-12 w-12 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <MessageCircle size={22} />
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">WhatsApp 1</p>
            <p className="text-sm font-medium text-slate-600 mt-1">+237 6 96 73 18 37</p>
          </div>
        </a>

        <a
          href="https://wa.me/237672601311"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 hover:border-green-600 hover:shadow-md transition-all group shadow-sm"
        >
          <div className="h-12 w-12 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <MessageCircle size={22} />
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">WhatsApp 2</p>
            <p className="text-sm font-medium text-slate-600 mt-1">+237 6 72 60 13 11</p>
          </div>
        </a>
      </div>

      {/* Horaires */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-start gap-4">
        <Clock size={22} className="shrink-0 text-amber-700 mt-0.5" />
        <div className="text-base text-amber-900 space-y-1">
          <p className="font-bold">Horaires de disponibilité du support</p>
          <p>Lundi – Vendredi : 07h30 – 15h30 (heure de Yaoundé, WAT)</p>
          <p className="text-sm text-amber-800">Les demandes reçues hors horaires seront traitées dès le prochain jour ouvrable.</p>
        </div>
      </div>

      {/* FAQ */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Search size={20} className="text-blue-900" />
          <h2 className="text-xl font-black text-slate-900">Questions fréquentes</h2>
        </div>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, i) => (
            <FaqItem key={i} q={item.question} a={item.answer} />
          ))}
        </div>
      </div>

      {/* Liens utiles */}
      <div className="bg-blue-900 rounded-2xl p-7 text-white shadow-sm">
        <div className="flex items-center gap-2.5 mb-5">
          <FileText size={20} />
          <h3 className="font-bold text-base uppercase tracking-wider">Liens utiles</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base">
          <Link to="/cgu" className="flex items-center gap-2 text-blue-200 hover:text-white transition-colors font-medium">
            <ArrowRight size={16} /> Conditions générales d'utilisation
          </Link>
          <Link to="/confidentialite" className="flex items-center gap-2 text-blue-200 hover:text-white transition-colors font-medium">
            <ArrowRight size={16} /> Politique de confidentialité
          </Link>
          <Link to="/mentions-legales" className="flex items-center gap-2 text-blue-200 hover:text-white transition-colors font-medium">
            <ArrowRight size={16} /> Mentions légales
          </Link>
          <Link to="/cookies" className="flex items-center gap-2 text-blue-200 hover:text-white transition-colors font-medium">
            <ArrowRight size={16} /> Gestion des cookies
          </Link>
        </div>
      </div>

      {/* Sécurité */}
      <div className="flex items-center gap-3 text-sm text-slate-500 justify-center">
        <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
        <span>CIVICA est une plateforme sécurisée. Ne communiquez jamais votre mot de passe à quiconque, y compris notre équipe de support.</span>
      </div>
    </div>
  );
};

