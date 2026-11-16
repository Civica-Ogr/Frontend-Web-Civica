import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-slate-500 font-medium">Vérification des habilitations de sécurité...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const requestedUrl = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(requestedUrl)}`} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-2xl mx-auto my-16 p-8 bg-white border border-red-200 rounded-2xl shadow-sm text-center space-y-4">
        <div className="w-14 h-14 mx-auto bg-red-50 text-red-600 rounded-2xl flex items-center justify-center">
          <ShieldAlert size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Accès Restreint</h2>
        <p className="text-sm text-slate-600">
          Votre rôle actuel (<span className="font-semibold text-slate-800">{user.role}</span>) ne dispose pas des privilèges requis pour accéder à cet espace administratif.
        </p>
        <div className="pt-4">
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-blue-900 rounded-xl hover:bg-blue-800 transition-colors"
          >
            Retourner au portail public
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
