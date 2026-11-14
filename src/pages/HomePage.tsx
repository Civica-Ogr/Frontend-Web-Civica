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
                  <div className="absolute top-4 left-4 right-4 sm:right-auto bg-slate-900/90 hover:bg-slate-900/95 backdrop-blur-md border border-white/20 hover:border-emerald-400/50 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-3 transition-all duration-300 hover:scale-[1.03] group">
                    <div className="h-9 w-9 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-emerald-500/30 transition-all duration-300 shadow-sm">
                      <ShieldCheck size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">Guichet Unique Dématérialisé</p>
                      <p className="text-[11px] text-slate-300">DGSN &middot; Communes &middot; Greffe</p>
                    </div>
                  </div>

                  {/* Badge flottant inférieur */}
                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 hover:bg-white backdrop-blur-md text-slate-900 p-4 rounded-2xl shadow-xl flex items-center justify-between border border-slate-200 hover:border-blue-400/60 transition-all duration-300 hover:scale-[1.02] group">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-emerald-200 transition-all duration-300 shadow-sm">
                        <Clock size={19} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">Traitement Accéléré</p>
                        <p className="text-[11px] text-slate-600">Notifications SMS & Email en direct</p>
                      </div>
                    </div>
                    <Link
                      to="/deposer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 bg-blue-50 hover:bg-blue-900 hover:text-white px-3.5 py-2 rounded-xl transition-all duration-200 group-hover:shadow"
                    >
                      <span>Postuler</span>
                      <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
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
            <div className="bg-white rounded-3xl border border-slate-200 hover:border-blue-400/80 overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between group relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-700 via-emerald-500 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div>
                <div className="relative h-60 overflow-hidden">
                  <img
                    src="/images/cni-biometrique.jpg"
                    alt="Carte Nationale d'Identité Biométrique du Cameroun avec puce électronique"
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute top-4 left-4 bg-blue-900/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md border border-white/10 group-hover:bg-blue-900 transition-colors">
                    Délégation Générale à la Sûreté Nationale (DGSN)
                  </div>
                  <div className="absolute bottom-4 right-4 bg-emerald-600/95 backdrop-blur-md text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 border border-white/20">
                    <Clock size={13} />
                    <span>Délai cible : 48h</span>
                  </div>
                </div>

                <div className="p-7 space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-900 transition-colors tracking-tight leading-snug">
                      Carte Nationale d'Identité (CNI) Biométrique
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Pré-enrôlement numérique sécurisé, téléversement de vos pièces justificatives certifiées et prise de rendez-vous prioritaire en poste d'identification.
                    </p>
                  </div>

                  <div className="bg-slate-50 group-hover:bg-blue-50/50 p-4 rounded-2xl border border-slate-100 group-hover:border-blue-100 transition-colors space-y-2">
                    <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                      <CheckCircle2 size={15} className="text-emerald-600 shrink-0 group-hover:scale-110 transition-transform" />
                      <span>Puce électronique sécurisée et conformité biométrique OACI</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                      <CheckCircle2 size={15} className="text-emerald-600 shrink-0 group-hover:scale-110 transition-transform" />
                      <span>Notification automatique SMS/Email dès la mise à disposition</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-7 pt-0">
                <Link
                  to="/deposer?demarche=CNI"
                  className="w-full inline-flex items-center justify-center gap-2.5 bg-blue-900 hover:bg-blue-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg text-sm"
                >
                  <span>Faire ma demande de CNI</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Carte Phare 2 : Acte de Naissance & BUNEC */}
            <div className="bg-white rounded-3xl border border-slate-200 hover:border-emerald-400/80 overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between group relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-600 via-blue-500 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div>
                <div className="relative h-60 overflow-hidden">
                  <img
                    src="/images/etat-civil-numerique.jpg"
                    alt="Validation numérique des actes de naissance dans un centre d'état civil au Cameroun"
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute top-4 left-4 bg-emerald-800/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md border border-white/10 group-hover:bg-emerald-800 transition-colors">
                    Bureau National de l'État Civil (BUNEC)
                  </div>
                  <div className="absolute bottom-4 right-4 bg-blue-900/95 backdrop-blur-md text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 border border-white/20">
                    <ShieldCheck size={13} />
                    <span>Acte Certifié Conforme</span>
                  </div>
                </div>

                <div className="p-7 space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-900 group-hover:text-emerald-700 transition-colors tracking-tight leading-snug">
                      Acte de Naissance &amp; État Civil Numérique
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Demande d'extrait ou de copie intégrale d'acte de naissance directement transmise au centre d'état civil ou à la mairie de votre commune d'origine.
                    </p>
                  </div>

                  <div className="bg-slate-50 group-hover:bg-emerald-50/50 p-4 rounded-2xl border border-slate-100 group-hover:border-emerald-100 transition-colors space-y-2">
                    <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                      <CheckCircle2 size={15} className="text-emerald-600 shrink-0 group-hover:scale-110 transition-transform" />
                      <span>Vérification d'authenticité et registre d'état civil numérisé</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                      <CheckCircle2 size={15} className="text-emerald-600 shrink-0 group-hover:scale-110 transition-transform" />
                      <span>Délivrance rapide certifiée avec timbre fiscal officiel</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-7 pt-0">
                <Link
                  to="/deposer?demarche=ACTE_NAISSANCE"
                  className="w-full inline-flex items-center justify-center gap-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg text-sm"
                >
                  <span>Demander un acte de naissance</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {demarches.map((dem) => (
                <div
                  key={dem.code}
                  className="rounded-3xl border border-slate-200 hover:border-blue-400/80 bg-white p-7 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="space-y-4">
                    <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-900 group-hover:bg-blue-900 group-hover:text-white group-hover:scale-110 shadow-sm transition-all duration-300 flex items-center justify-center font-bold">
                      <FileText size={22} className="transition-transform group-hover:rotate-3" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-black text-slate-900 group-hover:text-blue-900 transition-colors leading-snug tracking-tight">
                        {dem.titre}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed min-h-[44px]">
                        {dem.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 mt-6 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold bg-slate-50 group-hover:bg-blue-50 group-hover:text-blue-900 px-3 py-1.5 rounded-xl transition-colors">
                      <Clock size={14} className="text-blue-700" />
                      <span>Délai : {dem.delaiIndicatifJours} jours</span>
                    </div>
                    <Link
                      to={`/deposer?demarche=${dem.code}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 group-hover:text-emerald-700 transition-colors"
                    >
                      <span>Commencer</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ─── ENGAGEMENTS & TRANSPARENCE ─── */}
        <section className="bg-slate-100 py-14 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Un circuit administratif transparent et sécurisé
              </h2>
              <p className="text-sm text-slate-600">
                Chaque étape de votre dossier est certifiée et horodatée sans intermédiaire informel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="bg-white p-7 rounded-3xl border border-slate-200 hover:border-emerald-300 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 space-y-3 group relative overflow-hidden">
                <div className="h-12 w-12 mx-auto bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300 shadow-sm">
                  <CheckCircle2 size={22} />
                </div>
                <h4 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">Validation Documentaire</h4>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Vérification rigoureuse de la conformité de chaque pièce justificative par l'agent instructeur assermenté.
                </p>
              </div>

              <div className="bg-white p-7 rounded-3xl border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 space-y-3 group relative overflow-hidden">
                <div className="h-12 w-12 mx-auto bg-blue-50 text-blue-800 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-800 group-hover:text-white transition-all duration-300 shadow-sm">
                  <Building2 size={22} />
                </div>
                <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-900 transition-colors">Transferts Inter-Services</h4>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Routage automatique vers les services compétents (Mairie, DGSN, Tribunal) avec traçabilité intégrale.
                </p>
              </div>

              <div className="bg-white p-7 rounded-3xl border border-slate-200 hover:border-amber-300 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 space-y-3 group relative overflow-hidden">
                <div className="h-12 w-12 mx-auto bg-amber-50 text-amber-700 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white transition-all duration-300 shadow-sm">
                  <Lock size={22} />
                </div>
                <h4 className="text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors">Notifications en Temps Réel</h4>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Alerte par email et SMS à chaque mise à jour de statut et lors de la mise à disposition de votre document officiel.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── FOCUS DÉMARCHE : CASIER JUDICIAIRE & JUSTICE ─── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl overflow-hidden shadow-2xl border border-slate-800 hover:border-blue-500/50 transition-all duration-300 lg:grid lg:grid-cols-12 lg:items-center group">
            {/* Colonne Gauche : Image du Casier Judiciaire */}
            <div className="lg:col-span-6 relative h-72 sm:h-96 lg:h-full min-h-[420px] overflow-hidden">
              <img
                src="/images/casier-judiciaire.jpg"
                alt="Extrait de Casier Judiciaire officiel Bulletin n°3 au Greffe du Tribunal au Cameroun"
                className="w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
              <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md text-white text-xs font-bold px-3.5 py-1.5 rounded-full border border-white/20 shadow">
                Ministère de la Justice &middot; Greffe des Tribunaux
              </div>
              <div className="absolute bottom-4 left-4 bg-emerald-600/95 backdrop-blur-md text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 border border-white/20">
                <Clock size={13} />
                <span>Délai de délivrance : 24h &agrave; 72h</span>
              </div>
            </div>

            {/* Colonne Droite : Explications & Appel à l'action */}
            <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 space-y-6">
              <div className="inline-flex items-center gap-2 bg-blue-800/60 border border-blue-700/50 rounded-full px-3.5 py-1.5 text-xs font-semibold text-blue-200">
                <Scale size={14} className="text-amber-400" />
                <span>Extrait de Casier Judiciaire &middot; Bulletin N&deg;3</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-white group-hover:text-blue-100 transition-colors">
                Obtenez votre Casier Judiciaire sans files d'attente au Greffe
              </h2>

              <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
                Pour vos recrutements, concours administratifs, dossiers scolaires ou démarches de visa,
                déposez votre demande de <strong>Bulletin n°3</strong> en ligne. Votre dossier est
                transmis directement au Greffe du Tribunal de Première Instance compétent selon
                votre lieu de naissance.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
                <div className="flex items-start gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 p-3.5 rounded-xl transition-all duration-200 hover:-translate-y-0.5 group/item">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5 group-hover/item:scale-110 transition-transform" />
                  <span>Timbre fiscal officiel de 1 000 FCFA inclus</span>
                </div>
                <div className="flex items-start gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 p-3.5 rounded-xl transition-all duration-200 hover:-translate-y-0.5 group/item">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5 group-hover/item:scale-110 transition-transform" />
                  <span>Validité légale officielle de trois (3) mois</span>
                </div>
                <div className="flex items-start gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 p-3.5 rounded-xl transition-all duration-200 hover:-translate-y-0.5 group/item">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5 group-hover/item:scale-110 transition-transform" />
                  <span>Authentifié par signature du Greffier en chef</span>
                </div>
                <div className="flex items-start gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 p-3.5 rounded-xl transition-all duration-200 hover:-translate-y-0.5 group/item">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5 group-hover/item:scale-110 transition-transform" />
                  <span>Notification de retrait dès signature du bulletin</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/deposer?demarche=CASIER_JUDICIAIRE"
                  className="inline-flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-xl transition-all shadow-lg hover:shadow-xl text-sm"
                >
                  <span>Faire ma demande de casier</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
                </Link>
                <Link
                  to="/suivi"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3.5 rounded-xl transition-all text-sm border border-white/20 hover:border-white/40"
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
            <div className="bg-white rounded-3xl border border-slate-200 hover:border-blue-400/80 p-7 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 relative flex flex-col justify-between space-y-5 group overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-900 group-hover:bg-blue-900 group-hover:text-white group-hover:scale-110 shadow-sm transition-all duration-300 flex items-center justify-center font-bold">
                    <FileText size={22} className="transition-transform group-hover:rotate-3" />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-blue-900 group-hover:scale-110 transition-all duration-300 select-none">01</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 group-hover:text-blue-900 transition-colors tracking-tight leading-snug">
                  Choisissez votre Démarche
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed min-h-[60px]">
                  Sélectionnez le document désiré (CNI, Acte de Naissance, Casier Judiciaire) et consultez la liste officielle des pièces requises.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs font-semibold text-blue-900 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-600 group-hover:scale-125 transition-transform" />
                <span>100% sans déplacement</span>
              </div>
            </div>

            {/* Étape 2 */}
            <div className="bg-white rounded-3xl border border-slate-200 hover:border-emerald-400/80 p-7 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 relative flex flex-col justify-between space-y-5 group overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-600 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-800 group-hover:bg-emerald-700 group-hover:text-white group-hover:scale-110 shadow-sm transition-all duration-300 flex items-center justify-center font-bold">
                    <UploadCloud size={22} className="transition-transform group-hover:rotate-3" />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-emerald-700 group-hover:scale-110 transition-all duration-300 select-none">02</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 group-hover:text-emerald-700 transition-colors tracking-tight leading-snug">
                  Téléversez vos Pièces
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed min-h-[60px]">
                  Photographiez ou numérisez vos documents avec votre téléphone et remplissez les formulaires guidés étape par étape.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-600 group-hover:scale-125 transition-transform" />
                <span>Contrôle de format automatique</span>
              </div>
            </div>

            {/* Étape 3 */}
            <div className="bg-white rounded-3xl border border-slate-200 hover:border-amber-400/80 p-7 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 relative flex flex-col justify-between space-y-5 group overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-600 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-800 group-hover:bg-amber-600 group-hover:text-white group-hover:scale-110 shadow-sm transition-all duration-300 flex items-center justify-center font-bold">
                    <Building2 size={22} className="transition-transform group-hover:rotate-3" />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-amber-700 group-hover:scale-110 transition-all duration-300 select-none">03</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 group-hover:text-amber-800 transition-colors tracking-tight leading-snug">
                  Instruction Républicaine
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed min-h-[60px]">
                  Votre dossier est instruit en toute conformité par les agents assermentés de la DGSN, des mairies ou du Greffe territorial.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-600 group-hover:scale-125 transition-transform" />
                <span>Traçabilité horodatée intégrale</span>
              </div>
            </div>

            {/* Étape 4 */}
            <div className="bg-white rounded-3xl border border-slate-200 hover:border-blue-900/80 p-7 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 relative flex flex-col justify-between space-y-5 group overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-900 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-blue-900 text-white group-hover:bg-blue-800 group-hover:scale-110 shadow-sm transition-all duration-300 flex items-center justify-center font-bold">
                    <FileCheck size={22} className="transition-transform group-hover:rotate-3" />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-blue-900 group-hover:scale-110 transition-all duration-300 select-none">04</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 group-hover:text-blue-900 transition-colors tracking-tight leading-snug">
                  Retrait &amp; Notification
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed min-h-[60px]">
                  Recevez une alerte email et SMS dès la signature. Retirez votre document original en guichet prioritaire ou téléchargez l'extrait certifié.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs font-semibold text-blue-900 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-900 group-hover:scale-125 transition-transform" />
                <span>Notification en direct SMS / Email</span>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 2 : CHIFFRES CLÉS & COUVERTURE NATIONALE ─── */}
        <section className="bg-gradient-to-r from-blue-900 via-slate-900 to-blue-950 text-white py-14 px-4 sm:px-6 lg:px-8 rounded-3xl max-w-7xl mx-auto shadow-xl relative overflow-hidden">
          <div className="space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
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
              <div className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-400/50 rounded-2xl p-6 backdrop-blur-sm space-y-2.5 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl group">
                <p className="text-4xl sm:text-5xl font-black text-emerald-400 font-mono tracking-tight group-hover:scale-110 transition-transform duration-300 inline-block">48h</p>
                <p className="text-sm font-bold text-white uppercase tracking-wider group-hover:text-emerald-300 transition-colors">Délai Cible CNI</p>
                <p className="text-xs text-blue-200/90 leading-snug">Production accélérée en liaison avec la DGSN</p>
              </div>

              <div className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/50 rounded-2xl p-6 backdrop-blur-sm space-y-2.5 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl group">
                <p className="text-4xl sm:text-5xl font-black text-amber-400 font-mono tracking-tight group-hover:scale-110 transition-transform duration-300 inline-block">360+</p>
                <p className="text-sm font-bold text-white uppercase tracking-wider group-hover:text-amber-300 transition-colors">Centres Raccordés</p>
                <p className="text-xs text-blue-200/90 leading-snug">Bureaux d'état civil et communes du pays</p>
              </div>

              <div className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-400/50 rounded-2xl p-6 backdrop-blur-sm space-y-2.5 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl group">
                <p className="text-4xl sm:text-5xl font-black text-blue-400 font-mono tracking-tight group-hover:scale-110 transition-transform duration-300 inline-block">10</p>
                <p className="text-sm font-bold text-white uppercase tracking-wider group-hover:text-blue-300 transition-colors">Régions Couvertes</p>
                <p className="text-xs text-blue-200/90 leading-snug">Disponibilité sur l'ensemble du territoire national</p>
              </div>

              <div className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-rose-400/50 rounded-2xl p-6 backdrop-blur-sm space-y-2.5 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl group">
                <p className="text-4xl sm:text-5xl font-black text-rose-400 font-mono tracking-tight group-hover:scale-110 transition-transform duration-300 inline-block">0 F</p>
                <p className="text-sm font-bold text-white uppercase tracking-wider group-hover:text-rose-300 transition-colors">Frais Informels</p>
                <p className="text-xs text-blue-200/90 leading-snug">Tarification légale et traçabilité absolue des timbres</p>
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
            <div className="bg-white rounded-3xl border border-slate-200 hover:border-blue-400/80 p-7 space-y-3.5 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-900 transition-colors flex items-center gap-3">
                <span className="h-8 w-8 rounded-2xl bg-blue-50 text-blue-900 group-hover:bg-blue-600 group-hover:text-white group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 flex items-center justify-center text-xs font-black shrink-0 shadow-sm">?</span>
                Combien coûte le dépôt d'un dossier en ligne ?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed pl-11">
                L'utilisation de la plateforme CIVICA est <strong>entièrement gratuite</strong>. Vous ne payez que les droits de timbres fiscaux légalement exigés par l'administration (ex : 1 000 FCFA pour le casier judiciaire, tarif officiel de la CNI). Aucun intermédiaire ne peut vous réclamer des frais supplémentaires.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 hover:border-emerald-400/80 p-7 space-y-3.5 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-600 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-3">
                <span className="h-8 w-8 rounded-2xl bg-emerald-50 text-emerald-800 group-hover:bg-emerald-600 group-hover:text-white group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 flex items-center justify-center text-xs font-black shrink-0 shadow-sm">?</span>
                Comment savoir si mon document est disponible ?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed pl-11">
                Dès que votre document est signé et prêt pour le retrait, vous recevez automatiquement une alerte par email et SMS. Vous pouvez également consulter l'avancement à tout instant sur la page <strong>Suivi de dossier</strong> avec votre numéro unique.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 hover:border-amber-400/80 p-7 space-y-3.5 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-600 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors flex items-center gap-3">
                <span className="h-8 w-8 rounded-2xl bg-amber-50 text-amber-800 group-hover:bg-amber-600 group-hover:text-white group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 flex items-center justify-center text-xs font-black shrink-0 shadow-sm">?</span>
                Je n'ai pas de scanner, puis-je utiliser mon smartphone ?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed pl-11">
                <strong>Absolument</strong>. Une simple photo nette prise avec l'appareil photo de votre smartphone (en bonne luminosité, sans reflet et avec tous les angles visibles) est acceptée pour vos actes de naissance, certificats ou photos d'identité.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 hover:border-rose-400/80 p-7 space-y-3.5 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-600 to-rose-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <h3 className="text-base font-bold text-slate-900 group-hover:text-rose-700 transition-colors flex items-center gap-3">
                <span className="h-8 w-8 rounded-2xl bg-rose-50 text-rose-800 group-hover:bg-rose-600 group-hover:text-white group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 flex items-center justify-center text-xs font-black shrink-0 shadow-sm">?</span>
                Mes informations personnelles sont-elles protégées ?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed pl-11">
                Oui. Vos documents et données d'état civil sont protégés par chiffrement cryptographique et ne sont consultables que par les officiers et greffiers assermentés chargés de votre dossier, conformément à la Loi sur la cybersécurité au Cameroun.
              </p>
            </div>
          </div>

          {/* Encadré d'assistance directe */}
          <div className="bg-gradient-to-r from-blue-50/90 via-slate-50 to-emerald-50/90 border border-blue-200 hover:border-blue-400 rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-900 transition-colors">Besoin d'un accompagnement personnalisé ?</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Nos agents d'assistance citoyenne sont disponibles pour vous guider par WhatsApp ou par email du lundi au vendredi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="https://wa.me/237696731837"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-xl transition-all shadow-md hover:shadow-xl hover:scale-[1.02] text-sm"
              >
                <MessageCircle size={16} />
                <span>Assistance WhatsApp</span>
              </a>
              <Link
                to="/support"
                className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-blue-900 border border-slate-300 hover:border-blue-300 font-bold px-5 py-3.5 rounded-xl transition-all text-sm shadow-sm hover:shadow-md hover:scale-[1.02]"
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

