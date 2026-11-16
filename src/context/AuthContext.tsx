import React, { createContext, useContext, useState, useEffect } from 'react';
import { Utilisateur, JwtResponse } from '../types';
import { authApi } from '../api/auth.api';

interface AuthContextType {
  user: Utilisateur | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (jwtData: JwtResponse) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'civica_token';
const USER_KEY = 'civica_user';

function clearStoredSession(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  // Nettoie aussi d'éventuelles anciennes sessions persistées en localStorage
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function isTokenExpired(jwt: string): boolean {
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function readInitialToken(): string | null {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  const saved = sessionStorage.getItem(TOKEN_KEY);
  if (!saved || isTokenExpired(saved)) {
    clearStoredSession();
    return null;
  }
  return saved;
}

function readInitialUser(): Utilisateur | null {
  const tok = sessionStorage.getItem(TOKEN_KEY);
  if (!tok || isTokenExpired(tok)) {
    return null;
  }
  const saved = sessionStorage.getItem(USER_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as Utilisateur;
  } catch {
    clearStoredSession();
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(readInitialToken);
  const [user, setUser] = useState<Utilisateur | null>(readInitialUser);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = () => {
    setToken(null);
    setUser(null);
    clearStoredSession();
  };

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('civica:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('civica:unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    if (token) {
      if (isTokenExpired(token)) {
        logout();
        setIsLoading(false);
        return;
      }
      authApi
        .getCurrentUser()
        .then((fetchedUser) => {
          setUser(fetchedUser);
          sessionStorage.setItem(USER_KEY, JSON.stringify(fetchedUser));
        })
        .catch(() => {
          // Token expiré, révoqué ou invalide
          logout();
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [token]);

  const login = (jwtData: JwtResponse) => {
    setToken(jwtData.token);
    const u: Utilisateur = {
      id: jwtData.id,
      email: jwtData.email,
      nom: jwtData.nom,
      prenom: jwtData.prenom,
      telephone: jwtData.telephone,
      role: jwtData.role,
      serviceId: jwtData.serviceId,
      serviceNom: jwtData.serviceNom,
      organisationId: jwtData.organisationId,
      organisationNom: jwtData.organisationNom,
    };
    setUser(u);
    sessionStorage.setItem(TOKEN_KEY, jwtData.token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(u));
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  const refreshUser = async () => {
    if (token) {
      try {
        const u = await authApi.getCurrentUser();
        setUser(u);
        sessionStorage.setItem(USER_KEY, JSON.stringify(u));
      } catch (err) {
        console.error('Erreur de rafraîchissement utilisateur', err);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé au sein de AuthProvider');
  }
  return context;
};

