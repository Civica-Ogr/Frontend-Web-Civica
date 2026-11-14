import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Search,
  PlusCircle,
  FolderOpen,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-blue-900 text-white shadow-md border-b border-blue-800">
      {/* Bandeau tricolore Camerounais subtil */}
      <div className="h-1 w-full flex">
        <div className="w-1/3 bg-emerald-600"></div>
        <div className="w-1/3 bg-red-600"></div>
        <div className="w-1/3 bg-amber-500"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Titre officiel */}
          <Link to="/" className="flex items-center space-x-3 group">
            <img
              src="/civica-logo-mark.svg"
              alt="Armoiries Civica"
              className="h-9 w-9 drop-shadow transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col">
              <div className="flex items-center space-x-2">
                <span className="text-xl font-black tracking-tight leading-none text-white">
                  CIVICA
                </span>
                <span className="text-[10px] bg-blue-800 border border-blue-700 uppercase px-1.5 py-0.5 rounded text-blue-200 font-semibold tracking-wider">
                  Portail Public
                </span>
              </div>
              <span className="text-[10px] text-blue-200 tracking-wider uppercase font-medium">
                République du Cameroun
              </span>
            </div>
          </Link>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 text-sm font-medium">
            <Link
              to="/"
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                isActive('/') ? 'bg-blue-800 text-white shadow-inner' : 'text-blue-100 hover:bg-blue-800/60'
              }`}
            >
              <FileText size={16} strokeWidth={1.8} />
              <span>Accueil</span>
            </Link>

            <Link
              to="/suivi"
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                isActive('/suivi') ? 'bg-blue-800 text-white shadow-inner' : 'text-blue-100 hover:bg-blue-800/60'
              }`}
            >
              <Search size={16} strokeWidth={1.8} />
              <span>Suivre un dossier</span>
            </Link>

            <Link
              to="/deposer"
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                isActive('/deposer') ? 'bg-blue-800 text-white shadow-inner' : 'text-blue-100 hover:bg-blue-800/60'
              }`}
            >
              <PlusCircle size={16} strokeWidth={1.8} />
              <span>Nouvelle démarche</span>
            </Link>

            {isAuthenticated && (
              <Link
                to="/mes-dossiers"
                className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                  isActive('/mes-dossiers')
                    ? 'bg-blue-800 text-white shadow-inner'
                    : 'text-blue-100 hover:bg-blue-800/60'
                }`}
              >
                <FolderOpen size={16} strokeWidth={1.8} />
                <span>Mes dossiers</span>
              </Link>
            )}
          </nav>

          {/* Zone Compte / Auth Desktop */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-xs font-semibold text-white leading-tight">
                    {user.prenom} {user.nom}
                  </div>
                  <div className="text-[10px] text-blue-200 uppercase font-medium">
                    {user.role.replace('ROLE_', '')}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  title="Déconnexion"
                  className="p-2 rounded-lg text-blue-200 hover:text-white hover:bg-blue-800 transition-colors"
                >
                  <LogOut size={18} strokeWidth={1.8} />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-blue-100 hover:text-white px-3 py-2 rounded-lg hover:bg-blue-800 transition-colors"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-lg shadow transition-colors flex items-center gap-1.5"
                >
                  <User size={14} strokeWidth={1.8} />
                  <span>S'inscrire</span>
                </Link>
              </div>
            )}
          </div>

          {/* Bouton Hamburger Mobile */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-blue-100 hover:text-white hover:bg-blue-800 focus:outline-none"
              aria-label="Menu principal"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu Déroulant Mobile */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-blue-950 border-t border-blue-800 px-4 pt-3 pb-5 space-y-2 shadow-2xl">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-blue-900"
          >
            <FileText size={18} />
            <span>Accueil</span>
          </Link>

          <Link
            to="/suivi"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-blue-900"
          >
            <Search size={18} />
            <span>Suivre un dossier</span>
          </Link>

          <Link
            to="/deposer"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-blue-900"
          >
            <PlusCircle size={18} />
            <span>Nouvelle démarche</span>
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/mes-dossiers"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-blue-900"
              >
                <FolderOpen size={18} />
                <span>Mes dossiers</span>
              </Link>
              <div className="pt-3 border-t border-blue-900 flex justify-between items-center px-3">
                <span className="text-xs text-blue-300">
                  {user?.prenom} {user?.nom}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-xs text-rose-300 flex items-center gap-1 hover:underline"
                >
                  <LogOut size={14} />
                  <span>Se déconnecter</span>
                </button>
              </div>
            </>
          ) : (
            <div className="pt-3 border-t border-blue-900 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 text-sm font-semibold rounded-lg bg-blue-900 text-blue-100 hover:bg-blue-800"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500"
              >
                Inscription
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
