import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../api/auth.api';
import { useAuth } from '../context/AuthContext';
import { Lock, AlertCircle, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/';

  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifiant, setIdentifiant] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnverified, setIsUnverified] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsUnverified(false);
    setLoading(true);

    try {
      const jwtData = await authApi.signin({ identifiant, password });
      login(jwtData);
      navigate(redirectUrl);
    } catch (err: any) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || 'Identifiant ou mot de passe incorrect.';

      if (status === 403) {
        setIsUnverified(true);
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
        {/* En-tête */}
        <div className="text-center space-y-2">
          <div className="h-12 w-12 mx-auto bg-blue-50 text-blue-900 rounded-xl flex items-center justify-center font-bold">
            <Lock size={22} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Connexion Citoyenne
          </h1>
          <p className="text-xs text-slate-500">
            Accédez à vos démarches et dossiers administratifs sécurisés.
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-800 text-xs leading-relaxed">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span>{error}</span>
              {isUnverified && (
                <div className="pt-1">
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(identifiant)}`}
                    className="font-bold underline text-rose-900 hover:text-rose-950 block"
                  >
                    Cliquez ici pour saisir votre code de vérification
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Adresse email ou Téléphone
            </label>
            <div className="relative">
              <input
                type="text"
                required
                autoComplete="username"
                value={identifiant}
                onChange={(e) => setIdentifiant(e.target.value)}
                placeholder="Ex : citoyen@gmail.com ou +237699..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Vous pouvez utiliser indifféremment votre email ou votre numéro camerounais.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Mot de passe
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors shadow text-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Vérification des identifiants...</span>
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
            Vous n'avez pas encore de compte citoyen ?
          </p>
          <Link
            to="/register"
            className="inline-block text-xs font-bold text-blue-900 hover:underline"
          >
            Créer un compte en 2 minutes
          </Link>
        </div>
      </div>
    </div>
  );
};
