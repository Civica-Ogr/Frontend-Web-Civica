import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../api/auth.api';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardRoute } from '../utils/roles';
import { PasswordInput } from '../components/common/PasswordInput';
import {
  Lock,
  AlertCircle,
  ArrowRight,
  Mail,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Users,
  Loader2,
} from 'lucide-react';

interface TeamMember {
  name: string;
  role: string;
  detail: string;
  initials: string;
  gradient: string;
}

const PROTOTYPE_TEAM: TeamMember[] = [
  {
    name: 'M. NASSARAMADJI Nasaire',
    role: 'Scrum Master',
    detail: 'Conception, coordination & développement du prototype CIVICA',
    initials: 'NN',
    gradient: 'from-blue-500 to-cyan-400',
  },
  {
    name: 'Mde NYAMA KOUM Shammah Hosanna',
    role: 'Équipe Prototype CIVICA',
    detail: 'Conception & réalisation du prototype CIVICA · Master 1 Info',
    initials: 'NH',
    gradient: 'from-emerald-500 to-teal-400',
  },
];

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const explicitRedirect = searchParams.get('redirect');

  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifiant, setIdentifiant] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeMemberIndex, setActiveMemberIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveMemberIndex((prev) => (prev + 1) % PROTOTYPE_TEAM.length);
    }, 4000);
    return () => window.clearInterval(interval);
  }, []);

  const activeMember = PROTOTYPE_TEAM[activeMemberIndex];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const jwtData = await authApi.signin({ identifiant, password });
      login(jwtData);
      const target =
        explicitRedirect && explicitRedirect !== '/'
          ? explicitRedirect
          : getDefaultDashboardRoute(jwtData.role);
      navigate(target);
    } catch (err: any) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || 'Identifiant ou mot de passe incorrect.';

      if (status === 403) {
        const emailFromResponse = err.response?.data?.email || identifiant;
        navigate(`/verify-email?email=${encodeURIComponent(emailFromResponse)}`);
        return;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[85vh] overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/60 to-slate-100 flex items-center justify-center px-4 py-10 sm:py-14">
      {/* Halos d'arrière-plan animés */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl civica-float-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl civica-float-slow"
      />

      <div className="relative w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Panneau institutionnel + Petite carte animée de l'équipe (4s) */}
        <section
          aria-label="Présentation de la plateforme et de l'équipe CIVICA"
          className="order-2 lg:order-1 lg:col-span-6 relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 text-white p-7 sm:p-9 shadow-xl flex flex-col justify-between gap-6 civica-enter-up"
        >
          {/* Accent tricolore discret */}
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-rose-500 to-amber-400"
          />

          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm text-xs font-semibold text-blue-100">
              <img src="/civica-logo-mark.svg" alt="" className="h-4 w-4" />
              <span>République du Cameroun · Portail CIVICA</span>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                Vos démarches publiques, simples, traçables et sécurisées.
              </h2>
              <p className="text-sm text-blue-100/80 leading-relaxed">
                Accédez à votre espace citoyen, agent instructeur ou responsable administratif avec une authentification unifiée.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-blue-100/90">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                <span>Suivi en temps réel par numéro de dossier</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck size={15} className="text-cyan-300 shrink-0" />
                <span>Contrôle d&apos;accès RBAC, OTP e-mail &amp; règle des quatre yeux</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Sparkles size={15} className="text-amber-300 shrink-0" />
                <span>Assistant CIVICA IA consultatif avec anonymisation PII</span>
              </li>
            </ul>
          </div>

          {/* Petite carte animée : alternance toutes les 4 secondes */}
          <div
            aria-live="off"
            className="relative rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md p-4 shadow-lg"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                <Users size={13} />
                <span>Équipe Prototype · INF4027</span>
              </div>
              <div className="flex items-center gap-1.5" aria-label="Sélection du membre de l'équipe">
                {PROTOTYPE_TEAM.map((member, index) => (
                  <button
                    key={member.name}
                    type="button"
                    onClick={() => setActiveMemberIndex(index)}
                    aria-label={`Afficher ${member.name}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index === activeMemberIndex
                        ? 'w-5 bg-emerald-400'
                        : 'w-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div key={activeMemberIndex} className="civica-team-swap flex items-center gap-3.5 min-h-[64px]">
              <div
                className={`h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br ${activeMember.gradient} flex items-center justify-center font-black text-sm text-slate-950 shadow-md`}
              >
                {activeMember.initials}
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/30 text-[10px] font-bold uppercase tracking-wider text-emerald-200 mb-1">
                  {activeMember.role}
                </span>
                <p className="text-sm sm:text-[15px] font-extrabold text-white leading-snug">
                  {activeMember.name}
                </p>
                <p className="text-[11px] text-blue-100/80 leading-snug">
                  {activeMember.detail}
                </p>
              </div>
            </div>

            {/* Barre de progression visuelle 4s */}
            <div className="mt-3 h-1 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                key={`bar-${activeMemberIndex}`}
                className="h-full w-full rounded-full bg-gradient-to-r from-cyan-300 to-emerald-400 civica-progress-4s"
              />
            </div>
          </div>
        </section>

        {/* Carte de connexion */}
        <section
          aria-labelledby="login-heading"
          className="order-1 lg:order-2 lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-9 shadow-xl flex flex-col justify-center space-y-6 civica-enter-up"
        >
          <div className="text-center space-y-2">
            <div className="h-12 w-12 mx-auto bg-gradient-to-br from-blue-900 to-blue-700 text-white rounded-2xl flex items-center justify-center shadow-md shadow-blue-900/20">
              <Lock size={21} />
            </div>
            <h1 id="login-heading" className="text-2xl font-black text-slate-900 tracking-tight">
              Connexion à CIVICA
            </h1>
            <p className="text-xs text-slate-500">
              Portail Citoyen &amp; Espace Professionnel (Agents, Responsables, Administration).
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-800 text-xs leading-relaxed civica-enter-up"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-identifiant"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Adresse email ou Téléphone
              </label>
              <div className="relative group">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-blue-700 transition-colors"
                >
                  <Mail size={16} />
                </span>
                <input
                  id="login-identifiant"
                  name="identifiant"
                  type="text"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                  placeholder="Ex : citoyen@gmail.com ou +237699..."
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/20"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Vous pouvez utiliser indifféremment votre email ou votre numéro camerounais.
              </p>
            </div>

            <PasswordInput
              id="login-password"
              name="password"
              label="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              enterKeyHint="done"
              hasError={Boolean(error)}
              accent="blue"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] bg-gradient-to-r from-blue-900 via-blue-800 to-blue-700 hover:from-blue-800 hover:to-blue-600 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-blue-900/20 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 text-sm flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Vérification des identifiants...</span>
                </>
              ) : (
                <>
                  <span>Se connecter</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center space-y-2">
            <p className="text-xs text-slate-500">
              Vous n&apos;avez pas encore de compte citoyen ?
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 hover:text-blue-700 hover:underline transition-colors"
            >
              <span>Créer un compte en 2 minutes</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
