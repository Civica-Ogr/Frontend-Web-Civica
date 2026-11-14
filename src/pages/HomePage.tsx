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
} from 'lucide-react';
import { CardSkeleton } from '../components/common/Skeleton';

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
    <>
      <div className="space-y-16 pb-16">
      {/* ─── HERO SECTION & SUIVI RAPIDE ─── */}
      <section className="bg-gradient-to-b from-blue-900 via-blue-950 to-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8 shadow-xl">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-blue-800/80 border border-blue-700/60 rounded-full px-3 py-1 text-xs font-semibold text-blue-200">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>Service Public Numérique Officiel · République du Cameroun</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Suivi et Dématérialisation des Démarches Administratives
          </h1>

          <p className="text-base sm:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Obtenez votre <strong>Carte Nationale d'Identité</strong>, votre <strong>Acte de Naissance</strong> ou votre <strong>Casier Judiciaire</strong> en toute transparence entre les services de l'État.
          </p>

          {/* Formulaire de recherche instantanée */}
          <form
            onSubmit={handleSearch}
            className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 bg-white/10 p-2 rounded-2xl backdrop-blur-md border border-white/20 shadow-2xl"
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
                className="w-full pl-11 pr-4 py-3 bg-white text-slate-900 placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm shadow-inner"
              />
            </div>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2 text-sm"
            >
              <Search size={16} />
              <span>Suivre mon dossier</span>
            </button>
          </form>

          <p className="text-xs text-blue-300">
            Consultation publique instantanée, sans mot de passe requis avec votre numéro de suivi.
          </p>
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
    </div>
      <Footer />
    </>
  );
};

