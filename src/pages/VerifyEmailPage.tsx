import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../api/auth.api';
import { useAuth } from '../context/AuthContext';
import { MailCheck, AlertCircle, CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';

  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !code) return;

    setError(null);
    setLoading(true);

    try {
      const jwtData = await authApi.verifyEmail({
        email: email.trim(),
        code: code.trim(),
      });

      // Connexion automatique avec le jeton reçu
      login(jwtData);
      navigate('/deposer');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Code de vérification invalide ou expiré.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError('Veuillez renseigner votre adresse email.');
      return;
    }
    if (countdown > 0) return;

    setResending(true);
    setError(null);
    setResendMessage(null);

    try {
      const res = await authApi.resendCode({ email: email.trim() });
      setResendMessage(res.message || 'Un nouveau code vous a été envoyé.');
      setCountdown(60); // Compte à rebours de 1 minute
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Impossible de renvoyer le code pour le moment."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
        {/* En-tête */}
        <div className="text-center space-y-2">
          <div className="h-12 w-12 mx-auto bg-blue-50 text-blue-900 rounded-xl flex items-center justify-center font-bold">
            <MailCheck size={24} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Vérification de l'Adresse Email
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Pour activer votre compte, veuillez saisir le code à 6 chiffres envoyé à votre adresse courriel.
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-800 text-xs">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Message de renvoi avec succès */}
        {resendMessage && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5 text-emerald-800 text-xs">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <span>{resendMessage}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Adresse Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@domaine.com"
              className="w-full px-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Code de vérification (6 chiffres)
            </label>
            <input
              type="text"
              required
              maxLength={6}
              inputMode="numeric"
              pattern="[0-9]{6}"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex : 123456"
              className="w-full text-center tracking-[0.5em] text-2xl font-bold font-mono px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <p className="text-[11px] text-slate-400 text-center mt-1">
              Le code est valable pendant 15 minutes.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors shadow text-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Vérification en cours...</span>
            ) : (
              <>
                <span>Valider et activer mon compte</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 flex flex-col items-center gap-2 text-center">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || countdown > 0}
            className="text-xs font-bold text-blue-900 hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <RefreshCw size={13} className={resending ? 'animate-spin' : ''} />
            <span>
              {countdown > 0
                ? `Renvoyer un nouveau code (${countdown}s)`
                : 'Renvoyer un nouveau code par email'}
            </span>
          </button>

          <Link to="/login" className="text-xs text-slate-500 hover:text-slate-800">
            Retour à la page de connexion
          </Link>
        </div>
      </div>
    </div>
  );
};

