import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profilApi } from '../api/profil.api';
import { DashboardLayout, type SidebarNavItem } from '../components/common/DashboardLayout';
import type { Utilisateur } from '../types';
import { getDefaultDashboardRoute, getRoleLabel, isStaffRole } from '../utils/roles';
import {
  User,
  Lock,
  Phone,
  Mail,
  Building2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  KeyRound,
  LayoutDashboard,
  FolderOpen,
  Calendar,
  Loader2,
} from 'lucide-react';

type SettingsTab = 'infos' | 'securite';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  autoComplete?: string;
  helperText?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  helperText,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-colors"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-700"
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {helperText && <p className="mt-1 text-[11px] text-slate-500">{helperText}</p>}
    </div>
  );
};

function getApiErrorMessage(err: unknown, fallback: string): string {
  const axiosErr = err as { response?: { data?: { message?: string; errors?: Record<string, string> } } };
  const data = axiosErr?.response?.data;
  if (data?.message) return data.message;
  if (data?.errors) {
    const firstMsg = Object.values(data.errors)[0];
    if (firstMsg) return firstMsg;
  }
  return fallback;
}

function evaluatePasswordStrength(pwd: string): { label: string; score: number; colorClass: string } {
  if (!pwd) return { label: '', score: 0, colorClass: 'bg-slate-200' };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (score <= 1) return { label: 'Faible', score: 1, colorClass: 'bg-rose-500' };
  if (score === 2) return { label: 'Moyen', score: 2, colorClass: 'bg-amber-500' };
  if (score === 3) return { label: 'Bon', score: 3, colorClass: 'bg-emerald-500' };
  return { label: 'Très fort', score: 4, colorClass: 'bg-emerald-600' };
}

export const SettingsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('infos');
  const [profil, setProfil] = useState<Utilisateur | null>(user);
  const [loadingProfil, setLoadingProfil] = useState(true);

  // Formulaire informations personnelles
  const [prenom, setPrenom] = useState(user?.prenom || '');
  const [nom, setNom] = useState(user?.nom || '');
  const [telephone, setTelephone] = useState(user?.telephone || '');
  const [savingInfos, setSavingInfos] = useState(false);
  const [infosSuccess, setInfosSuccess] = useState<string | null>(null);
  const [infosError, setInfosError] = useState<string | null>(null);

  // Formulaire changement de mot de passe
  const [ancienMotDePasse, setAncienMotDePasse] = useState('');
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState('');
  const [confirmationMotDePasse, setConfirmationMotDePasse] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoadingProfil(true);
      try {
        const data = await profilApi.getProfil();
        if (!mounted) return;
        setProfil(data);
        setPrenom(data.prenom || '');
        setNom(data.nom || '');
        setTelephone(data.telephone || '');
      } catch {
        if (mounted && user) {
          setProfil(user);
          setPrenom(user.prenom || '');
          setNom(user.nom || '');
          setTelephone(user.telephone || '');
        }
      } finally {
        if (mounted) setLoadingProfil(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [user?.id]);

  const currentProfil = profil || user;
  const initials = `${currentProfil?.prenom?.[0] || ''}${currentProfil?.nom?.[0] || ''}`.toUpperCase() || 'U';
  const dashboardRoute =
    currentProfil && isStaffRole(currentProfil.role)
      ? getDefaultDashboardRoute(currentProfil.role)
      : undefined;

  const hasInfoChanges =
    prenom.trim() !== (currentProfil?.prenom || '') ||
    nom.trim() !== (currentProfil?.nom || '') ||
    telephone.trim() !== (currentProfil?.telephone || '');

  const handleResetInfos = () => {
    setPrenom(currentProfil?.prenom || '');
    setNom(currentProfil?.nom || '');
    setTelephone(currentProfil?.telephone || '');
    setInfosError(null);
    setInfosSuccess(null);
  };

  const handleSubmitInfos = async (e: React.FormEvent) => {
    e.preventDefault();
    setInfosError(null);
    setInfosSuccess(null);

    if (!prenom.trim() || !nom.trim()) {
      setInfosError('Le prénom et le nom de famille sont obligatoires.');
      return;
    }

    setSavingInfos(true);
    try {
      const updated = await profilApi.updateProfil({
        prenom: prenom.trim(),
        nom: nom.trim(),
        telephone: telephone.trim() || undefined,
      });
      setProfil(updated);
      setPrenom(updated.prenom);
      setNom(updated.nom);
      setTelephone(updated.telephone || '');
      await refreshUser();
      setInfosSuccess('Vos informations personnelles ont été enregistrées avec succès.');
    } catch (err) {
      setInfosError(getApiErrorMessage(err, 'Impossible de mettre à jour votre profil.'));
    } finally {
      setSavingInfos(false);
    }
  };

  const handleSubmitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!ancienMotDePasse || !nouveauMotDePasse || !confirmationMotDePasse) {
      setPasswordError('Veuillez remplir tous les champs de mot de passe.');
      return;
    }
    if (nouveauMotDePasse.length < 6) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (nouveauMotDePasse !== confirmationMotDePasse) {
      setPasswordError('La confirmation du nouveau mot de passe ne correspond pas.');
      return;
    }
    if (nouveauMotDePasse === ancienMotDePasse) {
      setPasswordError('Le nouveau mot de passe doit être différent de l’actuel.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await profilApi.changePassword({
        ancienMotDePasse,
        nouveauMotDePasse,
        confirmationMotDePasse,
      });
      setAncienMotDePasse('');
      setNouveauMotDePasse('');
      setConfirmationMotDePasse('');
      setPasswordSuccess(res.message || 'Votre mot de passe a été modifié avec succès.');
    } catch (err) {
      setPasswordError(getApiErrorMessage(err, 'Impossible de modifier le mot de passe.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const pwdStrength = evaluatePasswordStrength(nouveauMotDePasse);

  const navItems: SidebarNavItem[] = [
    { id: 'infos', label: 'Informations personnelles', icon: User },
    { id: 'securite', label: 'Sécurité & Mot de passe', icon: KeyRound },
  ];

  const headerActions = dashboardRoute ? (
    <Link
      to={dashboardRoute}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors"
    >
      <LayoutDashboard size={15} />
      <span>Retour au tableau de bord</span>
    </Link>
  ) : (
    <Link
      to="/mes-dossiers"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors"
    >
      <FolderOpen size={15} />
      <span>Mes dossiers</span>
    </Link>
  );

  return (
    <DashboardLayout
      title="Gestion de mon profil"
      subtitle="Consultez votre identité numérique CIVICA et mettez à jour vos coordonnées ou votre mot de passe."
      badgeLabel="Paramètres du compte"
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={(id) => setActiveTab(id as SettingsTab)}
      headerActions={headerActions}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Colonne gauche : Carte résumé identité */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-900 to-blue-700 text-white font-extrabold text-lg flex items-center justify-center shadow-sm shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="text-base font-extrabold text-slate-900 truncate">
                  {currentProfil?.prenom} {currentProfil?.nom}
                </div>
                <div className="text-xs text-slate-500 truncate">{currentProfil?.email}</div>
                <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200/70">
                  {getRoleLabel(currentProfil?.role)}
                </span>
              </div>
            </div>

            <div className="pt-4 space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Statut du compte</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <CheckCircle2 size={12} />
                  {currentProfil?.actif === false ? 'Désactivé' : 'Actif'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Email vérifié</span>
                <span className="font-semibold text-slate-800">
                  {currentProfil?.emailVerifie === false ? 'Non' : 'Oui'}
                </span>
              </div>

              {(currentProfil?.serviceNom || currentProfil?.organisationNom) && (
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <Building2 size={12} />
                    Affectation administrative
                  </div>
                  {currentProfil.organisationNom && (
                    <div className="font-semibold text-slate-800">{currentProfil.organisationNom}</div>
                  )}
                  {currentProfil.serviceNom && (
                    <div className="text-slate-600">{currentProfil.serviceNom}</div>
                  )}
                </div>
              )}

              {currentProfil?.createdAt && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} />
                    Membre depuis
                  </span>
                  <span className="font-medium text-slate-700">
                    {new Date(currentProfil.createdAt).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Colonne droite : Contenu de l'onglet actif */}
        <section className="lg:col-span-8">
          {loadingProfil ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 flex flex-col items-center justify-center text-slate-500">
              <Loader2 size={28} className="animate-spin text-blue-900 mb-3" />
              <p className="text-sm font-medium">Chargement de votre profil...</p>
            </div>
          ) : activeTab === 'infos' ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7">
              <div className="pb-4 mb-5 border-b border-slate-100">
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <User size={19} className="text-blue-900" />
                  Informations personnelles
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Modifiez votre nom, prénom ou numéro de téléphone associé à votre compte.
                </p>
              </div>

              {infosSuccess && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" />
                  <span>{infosSuccess}</span>
                </div>
              )}

              {infosError && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2.5">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" />
                  <span>{infosError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitInfos} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="profil-prenom" className="block text-xs font-bold text-slate-700 mb-1.5">
                      Prénom <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="profil-prenom"
                      type="text"
                      required
                      maxLength={100}
                      value={prenom}
                      onChange={(e) => setPrenom(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-colors"
                      placeholder="Votre prénom"
                    />
                  </div>

                  <div>
                    <label htmlFor="profil-nom" className="block text-xs font-bold text-slate-700 mb-1.5">
                      Nom de famille <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="profil-nom"
                      type="text"
                      required
                      maxLength={100}
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-colors"
                      placeholder="Votre nom"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="profil-telephone" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Numéro de téléphone
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="profil-telephone"
                      type="tel"
                      maxLength={50}
                      value={telephone}
                      onChange={(e) => setTelephone(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-colors"
                      placeholder="Ex: +237 6XX XX XX XX"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Utilisé pour les notifications et la connexion rapide par téléphone.
                  </p>
                </div>

                <div>
                  <label htmlFor="profil-email" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Adresse email (identifiant)
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="profil-email"
                      type="email"
                      disabled
                      value={currentProfil?.email || ''}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-500 cursor-not-allowed"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Votre adresse email est vérifiée et sert d’identifiant principal du compte.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleResetInfos}
                    disabled={!hasInfoChanges || savingInfos}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <RotateCcw size={14} />
                    <span>Annuler les changements</span>
                  </button>
                  <button
                    type="submit"
                    disabled={!hasInfoChanges || savingInfos}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    {savingInfos ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    <span>{savingInfos ? 'Enregistrement...' : 'Enregistrer le profil'}</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7">
              <div className="pb-4 mb-5 border-b border-slate-100">
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Lock size={19} className="text-blue-900" />
                  Sécurité & Mot de passe
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Choisissez un mot de passe robuste d’au moins 6 caractères pour sécuriser votre accès.
                </p>
              </div>

              {passwordSuccess && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              {passwordError && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2.5">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" />
                  <span>{passwordError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitPassword} className="space-y-5">
                <PasswordInput
                  id="pwd-current"
                  label="Mot de passe actuel"
                  value={ancienMotDePasse}
                  onChange={setAncienMotDePasse}
                  placeholder="Entrez votre mot de passe actuel"
                  autoComplete="current-password"
                />

                <div>
                  <PasswordInput
                    id="pwd-new"
                    label="Nouveau mot de passe"
                    value={nouveauMotDePasse}
                    onChange={setNouveauMotDePasse}
                    placeholder="Minimum 6 caractères"
                    autoComplete="new-password"
                  />
                  {nouveauMotDePasse && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="text-slate-500">Robustesse estimée</span>
                        <span className="font-bold text-slate-700">{pwdStrength.label}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 h-1.5">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`rounded-full transition-colors ${
                              step <= pwdStrength.score ? pwdStrength.colorClass : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <PasswordInput
                    id="pwd-confirm"
                    label="Confirmer le nouveau mot de passe"
                    value={confirmationMotDePasse}
                    onChange={setConfirmationMotDePasse}
                    placeholder="Répétez le nouveau mot de passe"
                    autoComplete="new-password"
                  />
                  {confirmationMotDePasse && nouveauMotDePasse !== confirmationMotDePasse && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">
                      Les deux mots de passe ne correspondent pas.
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    {savingPassword ? <Loader2 size={15} className="animate-spin" /> : <KeyRound size={15} />}
                    <span>{savingPassword ? 'Mise à jour...' : 'Changer le mot de passe'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
};
