import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/auth.api';
import { PasswordInput } from '../components/common/PasswordInput';
import {
  UserPlus,
  AlertCircle,
  ArrowRight,
  User,
  Mail,
  Phone,
  CheckCircle2,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '+237',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const hasPasswordMismatch =
    formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword;
  const passwordsMatch =
    formData.password.length >= 6 &&
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe saisis ne sont pas identiques.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit comporter au moins 6 caractères.');
      return;
    }

    setLoading(true);

    try {
      await authApi.signup({
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        email: formData.email.trim(),
        telephone: formData.telephone.trim() === '+237' ? undefined : formData.telephone.trim(),
        password: formData.password,
      });

      navigate(`/verify-email?email=${encodeURIComponent(formData.email.trim())}`);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Une erreur est survenue lors de l'inscription."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[88vh] overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/50 to-emerald-50/40 flex items-center justify-center px-4 py-10 sm:py-14">
      {/* Halos d'arrière-plan animés */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl civica-float-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl civica-float-slow"
      />

      <div className="relative w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Panneau d'accueil citoyen */}
        <section
          aria-label="Étapes de création du compte citoyen"
          className="order-2 lg:order-1 lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-emerald-950 text-white p-7 sm:p-8 shadow-xl flex flex-col justify-between gap-6 civica-enter-up"
        >
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-rose-500 to-amber-400"
          />

          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm text-xs font-semibold text-emerald-200">
              <img src="/civica-logo-mark.svg" alt="" className="h-4 w-4" />
              <span>Espace Citoyen CIVICA</span>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                Créez votre compte en moins de 2 minutes.
              </h2>
              <p className="text-sm text-blue-100/80 leading-relaxed">
                Déposez vos pièces justificatives, payez par Mobile Money ou carte et suivez chaque étape d&apos;instruction.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                {
                  step: '1',
                  title: 'Renseignez votre identité',
                  desc: 'Nom, prénom, e-mail et téléphone camerounais.',
                },
                {
                  step: '2',
                  title: 'Validez par code OTP',
                  desc: 'Un code à 6 chiffres sécurise immédiatement votre adresse e-mail.',
                },
                {
                  step: '3',
                  title: 'Suivez vos dossiers (Web & Mobile)',
                  desc: 'Accédez à vos actes et notifications depuis le même compte.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-3 rounded-2xl bg-white/5 border border-white/10 p-3 transition-colors hover:bg-white/10"
                >
                  <span className="h-6 w-6 shrink-0 rounded-full bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center">
                    {item.step}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">{item.title}</p>
                    <p className="text-[11px] text-blue-100/75 leading-snug">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/25 p-3.5 flex items-center gap-3 text-xs text-emerald-100">
            <ShieldCheck size={18} className="text-emerald-300 shrink-0" />
            <span>Vos données personnelles sont protégées et chiffrées sur CIVICA.</span>
          </div>
        </section>

        {/* Carte d'inscription */}
        <section
          aria-labelledby="register-heading"
          className="order-1 lg:order-2 lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-9 shadow-xl space-y-6 civica-enter-up"
        >
          <div className="text-center space-y-2">
            <div className="h-12 w-12 mx-auto bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-2xl flex items-center justify-center shadow-md shadow-emerald-600/20">
              <UserPlus size={21} />
            </div>
            <h1 id="register-heading" className="text-2xl font-black text-slate-900 tracking-tight">
              Inscription Citoyenne
            </h1>
            <p className="text-xs text-slate-500">
              Créez votre compte pour soumettre et certifier vos démarches administratives.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-800 text-xs civica-enter-up"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="reg-nom"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Nom de famille *
                </label>
                <div className="relative group">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-emerald-600 transition-colors"
                  >
                    <User size={15} />
                  </span>
                  <input
                    id="reg-nom"
                    type="text"
                    name="nom"
                    required
                    autoComplete="family-name"
                    enterKeyHint="next"
                    value={formData.nom}
                    onChange={handleChange}
                    placeholder="Ex : Mbarga"
                    className="w-full min-h-[46px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-prenom"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Prénom(s) *
                </label>
                <div className="relative group">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-emerald-600 transition-colors"
                  >
                    <User size={15} />
                  </span>
                  <input
                    id="reg-prenom"
                    type="text"
                    name="prenom"
                    required
                    autoComplete="given-name"
                    enterKeyHint="next"
                    value={formData.prenom}
                    onChange={handleChange}
                    placeholder="Ex : Jean-Pierre"
                    className="w-full min-h-[46px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/20"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Adresse Email (Vérification obligatoire) *
              </label>
              <div className="relative group">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-emerald-600 transition-colors"
                >
                  <Mail size={15} />
                </span>
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre.email@domaine.com"
                  className="w-full min-h-[46px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/20"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Un code de vérification à 6 chiffres vous sera envoyé à cette adresse.
              </p>
            </div>

            <div>
              <label
                htmlFor="reg-telephone"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Numéro de téléphone (Cameroun)
              </label>
              <div className="relative group">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 group-focus-within:text-emerald-600 transition-colors"
                >
                  <Phone size={15} />
                </span>
                <input
                  id="reg-telephone"
                  type="tel"
                  name="telephone"
                  autoComplete="tel"
                  enterKeyHint="next"
                  value={formData.telephone}
                  onChange={handleChange}
                  placeholder="+237699000000"
                  className="w-full min-h-[46px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-sm font-mono text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/20"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Optionnel mais recommandé pour les alertes et la connexion directe par téléphone.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <PasswordInput
                id="reg-password"
                name="password"
                label="Mot de passe *"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                enterKeyHint="next"
                minLength={6}
                accent="emerald"
              />
              <PasswordInput
                id="reg-confirm-password"
                name="confirmPassword"
                label="Confirmer mot de passe *"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                enterKeyHint="done"
                minLength={6}
                hasError={hasPasswordMismatch}
                accent="emerald"
              />
            </div>

            {hasPasswordMismatch && (
              <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1.5">
                <AlertCircle size={13} />
                <span>Les deux mots de passe ne correspondent pas encore.</span>
              </p>
            )}
            {passwordsMatch && (
              <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 size={13} />
                <span>Mot de passe confirmé (6 caractères minimum respectés).</span>
              </p>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 text-sm flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Création du compte et envoi du code...</span>
                  </>
                ) : (
                  <>
                    <span>Créer mon compte citoyen</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center space-y-2">
            <p className="text-xs text-slate-500">Vous possédez déjà un compte ?</p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 hover:text-blue-700 hover:underline transition-colors"
            >
              <span>Se connecter directement</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
