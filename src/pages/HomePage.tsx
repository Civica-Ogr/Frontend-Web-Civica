import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { demarchesApi } from '../api/demarches.api';
import { Demarche } from '../types';
import { Footer } from '../components/common/Footer';
import {
  Search,
  FileText,
  Clock,
  ShieldCheck,
  Building2,
  ArrowRight,
  CheckCircle2,
  Lock,
  PlusCircle,
  Scale,
  UploadCloud,
  HelpCircle,
  MapPin,
  Award,
  MessageCircle,
  FileCheck,
} from 'lucide-react';
import { CardSkeleton } from '../components/common/Skeleton';
import { Cinematic3DBackground } from '../components/common/Cinematic3DBackground';

export const HomePage: React.FC = () => {
  const [numeroRecherche, setNumeroRecherche] = useState('');
  const [demarches, setDemarches] = useState<Demarche[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    demarchesApi
      .getDemarches()
      .then((data) => setDemarches(data))
      .catch((err) => console.error('Erreur chargement démarches', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (numeroRecherche.trim()) {
      navigate(`/suivi?numero=${encodeURIComponent(numeroRecherche.trim())}`);
    }
  };

  return (
    <div className="flex flex-col min-h-screen justify-between">
      <div className="space-y-16 pb-16 flex-1">
        {/* ─── HERO SECTION & SUIVI RAPIDE ─── */}
        <section className="bg-slate-950 text-white py-12 lg:py-20 px-4 sm:px-6 lg:px-8 shadow-2xl relative overflow-hidden">
          {/* Arrière-plan vidéo 3D cinématique avec overlay de contraste républicain */}
          <Cinematic3DBackground />

          <div className="max-w-7xl mx-auto lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center relative z-10">
            {/* Colonne gauche : Contenu & Recherche rapide */}
            <div className="lg:col-span-7 space-y-6 text-left">

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Vos Démarches Administratives <span className="text-emerald-400">Simples</span>, Rapides et Sécurisées
              </h1>

              <p className="text-base sm:text-lg text-blue-100 max-w-2xl leading-relaxed">
                Obtenez votre <strong>Carte Nationale d'Identité</strong>, votre <strong>Acte de Naissance</strong> ou votre <strong>Casier Judiciaire</strong> en toute transparence, sans intermédiaire ni déplacement inutile.
              </p>

              {/* Formulaire de recherche instantanée */}
              <form
                onSubmit={handleSearch}
                className="mt-6 flex flex-col sm:flex-row gap-3 bg-white/10 p-2.5 rounded-2xl backdrop-blur-md border border-white/20 shadow-2xl"
              >
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-200"
                  />
                  <input
                    type="text"
                    value={numeroRecherche}
                    onChange={(e) => setNumeroRecherche(e.target.value)}
                    placeholder="Ex : CIVICA-2026-11-14-DOS-001"
                    className="w-full pl-11 pr-4 py-3.5 bg-white text-slate-900 placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm shadow-inner"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-7 py-3.5 rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2 text-sm shrink-0"
                >
                  <Search size={16} />
                  <span>Suivre mon dossier</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-4 text-xs text-blue-200/90 pt-1">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-emerald-400" /> Consultation instantanée sans mot de passe
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock size={13} className="text-blue-300" /> Données protégées et chiffrées
                </span>
              </div>
            </div>

            {/* Colonne droite : Image hero avec badges animés */}
            <div className="lg:col-span-5 relative mt-10 lg:mt-0">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Effet bordure et ombre */}
                <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-3xl blur-lg" />

                <div className="relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-slate-800">
                  <img
                    src="/images/hero-citoyen.jpg"
                    alt="Citoyenne camerounaise utilisant la plateforme CIVICA devant l'Hôtel de Ville de Yaoundé"
                    className="w-full h-[400px] sm:h-[460px] object-cover object-top hover:scale-105 transition-transform duration-700"
                  />

                  {/* Badge flottant supérieur */}
                  <div className="absolute top-4 left-4 right-4 sm:right-auto bg-slate-900/90 backdrop-blur-md border border-white/20 text-white px-3.5 py-2 rounded-2xl shadow-xl flex items-center gap-2.5">
                    <div className="h-8 w-8 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                      <ShieldCheck size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Guichet Unique Dématérialisé</p>
                      <p className="text-[10px] text-slate-300">DGSN &middot; Communes &middot; Greffe</p>
                    </div>
                  </div>

                  {/* Badge flottant inférieur */}
                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md text-slate-900 p-3.5 rounded-2xl shadow-xl flex items-center justify-between border border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center shrink-0">
                        <Clock size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Traitement Accéléré</p>
                        <p className="text-[11px] text-slate-600">Notifications SMS & Email en direct</p>
                      </div>
                    </div>
                    <Link
                      to="/deposer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <span>Postuler</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── NOUVELLE SECTION : SERVICES PHARES EN IMAGES ─── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Priorités Nationales de Dématérialisation
            </h2>
            <p className="text-sm text-slate-600">
              Accédez directement aux deux démarches les plus sollicitées par les citoyens.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Carte Phare 1 : CNI Biométrique */}
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="relative h-56 overflow-hidden">
                  <img
                    src="/images/cni-biometrique.jpg"
                    alt="Carte Nationale d'Identité Biométrique du Cameroun avec puce électronique"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 bg-blue-900/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                    Délégation Générale à la Sûreté Nationale (DGSN)
                  </div>
                  <div className="absolute bottom-4 right-4 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5">
                    <Clock size={12} />
                    <span>Délai cible : 48h</span>
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    Carte Nationale d'Identité (CNI) Biométrique
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Pré-enrôlement numérique, téléversement de vos pièces justificatives certifiées et prise de rendez-vous prioritaire en poste de police d'identification.
                  </p>
                  <ul className="text-xs text-slate-500 space-y-1.5 pt-1">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>Puce sécurisée et conformité biométrique OACI</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>Notification automatique dès la mise à disposition</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="p-6 pt-0">
                <Link
                  to="/deposer?demarche=CNI"
                  className="w-full inline-flex items-center justify-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-xl transition-colors shadow text-sm"
                >
                  <span>Faire ma demande de CNI</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Carte Phare 2 : Acte de Naissance & BUNEC */}
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="relative h-56 overflow-hidden">
                  <img
                    src="/images/etat-civil-numerique.jpg"
                    alt="Validation numérique des actes de naissance dans un centre d'état civil au Cameroun"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 bg-emerald-800/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                    Bureau National de l'État Civil (BUNEC)
                  </div>
                  <div className="absolute bottom-4 right-4 bg-blue-900 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5">
                    <ShieldCheck size={12} />
                    <span>Acte Certifié Conforme</span>
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    Acte de Naissance &amp; État Civil Numérique
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Demande d'extrait ou de copie intégrale d'acte de naissance directement transmise au centre d'état civil ou à la mairie de votre commune d'origine.
                  </p>
                  <ul className="text-xs text-slate-500 space-y-1.5 pt-1">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>Vérification d'authenticité et registre numérisé</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>Délivrance rapide avec timbre fiscal officiel</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="p-6 pt-0">
                <Link
                  to="/deposer?demarche=ACTE_NAISSANCE"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl transition-colors shadow text-sm"
                >
                  <span>Demander un acte de naissance</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ─── CATALOGUE DES DÉMARCHES ─── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Démarches Administratives Disponibles
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Soumettez votre demande en ligne auprès de l'administration compétente.
              </p>
            </div>
            <Link
              to="/deposer"
              className="inline-flex items-center gap-2 text-sm font-bold text-white bg-blue-900 hover:bg-blue-800 px-4 py-2.5 rounded-xl shadow-sm transition-colors"
            >
              <PlusCircle size={16} />
              <span>Déposer une nouvelle demande</span>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {demarches.map((dem) => (
                <div
                  key={dem.code}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center font-bold">
                      <FileText size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {dem.titre}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {dem.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                      <Clock size={14} className="text-blue-700" />
                      <span>Délai indicatif : {dem.delaiIndicatifJours} jours</span>
                    </div>
                    <Link
                      to={`/deposer?demarche=${dem.code}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 hover:text-blue-700"
                    >
                      <span>Commencer</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ─── ENGAGEMENTS & TRANSPARENCE ─── */}
        <section className="bg-slate-100 py-12 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Un circuit administratif transparent et sécurisé
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2">
                Chaque étape de votre dossier est certifiée et horodatée sans intermédiaire informel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="h-10 w-10 mx-auto bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={20} />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Validation Documentaire</h4>
                <p className="text-xs text-slate-500">
                  Vérification rigoureuse de la conformité de chaque pièce justificative par l'agent instructeur.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="h-10 w-10 mx-auto bg-blue-50 text-blue-800 rounded-full flex items-center justify-center">
                  <Building2 size={20} />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Transferts Inter-Services</h4>
                <p className="text-xs text-slate-500">
                  Routage automatique vers les services compétents (Mairie, DGSN, Tribunal) avec traçabilité intégrale.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="h-10 w-10 mx-auto bg-amber-50 text-amber-700 rounded-full flex items-center justify-center">
                  <Lock size={20} />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Notifications en Temps Réel</h4>
                <p className="text-xs text-slate-500">
                  Alerte par email à chaque mise à jour de statut et lors de la mise à disposition de votre document.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── FOCUS DÉMARCHE : CASIER JUDICIAIRE & JUSTICE ─── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl overflow-hidden shadow-2xl border border-slate-800 lg:grid lg:grid-cols-12 lg:items-center">
            {/* Colonne Gauche : Image du Casier Judiciaire */}
            <div className="lg:col-span-6 relative h-72 sm:h-96 lg:h-full min-h-[400px] overflow-hidden">
              <img
                src="/images/casier-judiciaire.jpg"
                alt="Extrait de Casier Judiciaire officiel Bulletin n°3 au Greffe du Tribunal au Cameroun"
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/20 shadow">
                Ministère de la Justice &middot; Greffe des Tribunaux
              </div>
              <div className="absolute bottom-4 left-4 bg-emerald-600/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5">
                <Clock size={12} />
                <span>Délai de délivrance : 24h &agrave; 72h</span>
              </div>
            </div>

            {/* Colonne Droite : Explications & Appel à l'action */}
            <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 space-y-6">
              <div className="inline-flex items-center gap-2 bg-blue-800/60 border border-blue-700/50 rounded-full px-3.5 py-1 text-xs font-semibold text-blue-200">
                <Scale size={14} className="text-amber-400" />
                <span>Extrait de Casier Judiciaire &middot; Bulletin N&deg;3</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-white">
                Obtenez votre Casier Judiciaire sans files d'attente au Greffe
              </h2>

              <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
                Pour vos recrutements, concours administratifs, dossiers scolaires ou démarches de visa,
                déposez votre demande de <strong>Bulletin n°3</strong> en ligne. Votre dossier est
                transmis directement au Greffe du Tribunal de Première Instance compétent selon
                votre lieu de naissance.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
                <div className="flex items-start gap-2 bg-white/5 border border-white/10 p-3 rounded-xl">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Timbre fiscal officiel de 1 000 FCFA inclus</span>
                </div>
                <div className="flex items-start gap-2 bg-white/5 border border-white/10 p-3 rounded-xl">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Validité légale officielle de trois (3) mois</span>
                </div>
                <div className="flex items-start gap-2 bg-white/5 border border-white/10 p-3 rounded-xl">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Authentifié par signature du Greffier en chef</span>
                </div>
                <div className="flex items-start gap-2 bg-white/5 border border-white/10 p-3 rounded-xl">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Notification de retrait dès signature du bulletin</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/deposer?demarche=CASIER_JUDICIAIRE"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-xl transition-colors shadow-lg text-sm"
                >
                  <span>Faire ma demande de casier</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  to="/suivi"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3.5 rounded-xl transition-colors text-sm border border-white/20"
                >
                  <Search size={15} />
                  <span>Suivre une demande existante</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 1 : COMMENT ÇA MARCHE (PARCOURS EN 4 ÉTAPES) ─── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-900 border border-blue-200 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <span>Procédure Simplifiée</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Comment fonctionne CIVICA ?
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Un parcours 100% digitalisé conçu pour tous les citoyens camerounais, de la demande jusqu'à la délivrance du document.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Étape 1 */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between space-y-4 group">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-900 flex items-center justify-center font-bold">
                    <FileText size={22} />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-blue-900 transition-colors">01</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Choisissez votre Démarche</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Sélectionnez le document désiré (CNI, Acte de Naissance, Casier Judiciaire) et consultez la liste officielle des pièces requises.
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-blue-900 flex items-center gap-1">
                <span>Sans déplacement</span>
              </div>
            </div>

            {/* Étape 2 */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between space-y-4 group">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
                    <UploadCloud size={22} />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-emerald-700 transition-colors">02</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Téléversez vos Pièces</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Photographiez ou numérisez vos documents avec votre téléphone et remplissez les formulaires guidés étape par étape.
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <span>Contrôle de format automatique</span>
              </div>
            </div>

            {/* Étape 3 */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between space-y-4 group">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center font-bold">
                    <Building2 size={22} />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-amber-700 transition-colors">03</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Instruction Républicaine</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Votre dossier est instruit en toute conformité par les agents assermentés de la DGSN, des mairies ou du Greffe territorial.
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-amber-800 flex items-center gap-1">
                <span>Traçabilité horodatée</span>
              </div>
            </div>

            {/* Étape 4 */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between space-y-4 group">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-blue-900 text-white flex items-center justify-center font-bold">
                    <FileCheck size={22} />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-blue-900 transition-colors">04</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Retrait &amp; Notification</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Recevez une alerte email et SMS dès la signature. Retirez votre document original en guichet prioritaire ou téléchargez l'extrait certifié.
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-blue-900 flex items-center gap-1">
                <span>Notification en temps réel</span>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 2 : CHIFFRES CLÉS & COUVERTURE NATIONALE ─── */}
        <section className="bg-gradient-to-r from-blue-900 via-slate-900 to-blue-950 text-white py-14 px-4 sm:px-6 lg:px-8 rounded-3xl max-w-7xl mx-auto shadow-xl relative overflow-hidden">
          <div className="space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                <Award size={14} />
                <span>Modernisation Numérique de l'État</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                L'Impact de CIVICA à travers le Cameroun
              </h2>
              <p className="text-sm sm:text-base text-blue-200">
                La transformation digitale au service de l'efficacité administrative et de la satisfaction citoyenne.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm space-y-2">
                <p className="text-4xl sm:text-5xl font-black text-emerald-400 font-mono tracking-tight">48h</p>
                <p className="text-sm font-bold text-white uppercase tracking-wider">Délai Cible CNI</p>
                <p className="text-xs text-blue-200">Production accélérée en liaison avec la DGSN</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm space-y-2">
                <p className="text-4xl sm:text-5xl font-black text-amber-400 font-mono tracking-tight">360+</p>
                <p className="text-sm font-bold text-white uppercase tracking-wider">Centres Raccordés</p>
                <p className="text-xs text-blue-200">Bureaux d'état civil et communes du pays</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm space-y-2">
                <p className="text-4xl sm:text-5xl font-black text-blue-400 font-mono tracking-tight">10</p>
                <p className="text-sm font-bold text-white uppercase tracking-wider">Régions Couvertes</p>
                <p className="text-xs text-blue-200">Disponibilité sur l'ensemble du territoire national</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm space-y-2">
                <p className="text-4xl sm:text-5xl font-black text-rose-400 font-mono tracking-tight">0 F</p>
                <p className="text-sm font-bold text-white uppercase tracking-wider">Frais Informels</p>
                <p className="text-xs text-blue-200">Tarification légale et traçabilité absolue des timbres</p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-around gap-4 text-xs text-blue-200">
              <span className="flex items-center gap-1.5 font-medium">
                <MapPin size={14} className="text-emerald-400" /> Centre, Littoral, Ouest, Nord, Adamaoua, Extrême-Nord, Est, Sud, Nord-Ouest, Sud-Ouest
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck size={14} className="text-blue-400" /> Données hébergées et sécurisées
              </span>
            </div>
          </div>
        </section>

        {/* ─── SECTION 3 : FOIRE AUX QUESTIONS & ASSISTANCE CITOYENNE ─── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-900 border border-blue-200 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <HelpCircle size={14} />
              <span>Questions Fréquentes</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Tout ce que vous devez savoir
            </h2>
            <p className="text-base text-slate-600">
              Des réponses claires à vos interrogations sur la dématérialisation de vos dossiers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center text-xs font-black shrink-0">?</span>
                Combien coûte le dépôt d'un dossier en ligne ?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed pl-8">
                L'utilisation de la plateforme CIVICA est <strong>entièrement gratuite</strong>. Vous ne payez que les droits de timbres fiscaux légalement exigés par l'administration (ex : 1 000 FCFA pour le casier judiciaire, tarif officiel de la CNI). Aucun intermédiaire ne peut vous réclamer des frais supplémentaires.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-black shrink-0">?</span>
                Comment savoir si mon document est disponible ?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed pl-8">
                Dès que votre document est signé et prêt pour le retrait, vous recevez automatiquement une alerte par email et SMS. Vous pouvez également consulter l'avancement à tout instant sur la page <strong>Suivi de dossier</strong> avec votre numéro unique.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-black shrink-0">?</span>
                Je n'ai pas de scanner, puis-je utiliser mon smartphone ?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed pl-8">
                <strong>Absolument</strong>. Une simple photo nette prise avec l'appareil photo de votre smartphone (en bonne luminosité, sans reflet et avec tous les angles visibles) est acceptée pour vos actes de naissance, certificats ou photos d'identité.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-rose-100 text-rose-800 flex items-center justify-center text-xs font-black shrink-0">?</span>
                Mes informations personnelles sont-elles protégées ?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed pl-8">
                Oui. Vos documents et données d'état civil sont protégés par chiffrement cryptographique et ne sont consultables que par les officiers et greffiers assermentés chargés de votre dossier, conformément à la Loi sur la cybersécurité au Cameroun.
              </p>
            </div>
          </div>

          {/* Encadré d'assistance directe */}
          <div className="bg-blue-50 border border-blue-200 rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="text-xl font-bold text-slate-900">Besoin d'un accompagnement personnalisé ?</h3>
              <p className="text-sm text-slate-600">
                Nos agents d'assistance citoyenne sont disponibles pour vous guider par WhatsApp ou par email.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="https://wa.me/237696731837"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-xl transition-colors shadow text-sm"
              >
                <MessageCircle size={16} />
                <span>Assistance WhatsApp</span>
              </a>
              <Link
                to="/support"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-blue-900 border border-slate-300 font-bold px-5 py-3 rounded-xl transition-colors text-sm shadow-sm"
              >
                <HelpCircle size={16} />
                <span>Consulter le Support</span>
              </Link>
            </div>
          </div>
        </section>

      </div>
      <Footer />
    </div>
  );
};

