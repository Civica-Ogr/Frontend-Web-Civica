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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Utilisateur | null>(() => {
    const saved = localStorage.getItem('civica_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('civica_token');
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (token) {
      authApi
        .getCurrentUser()
        .then((fetchedUser) => {
          setUser(fetchedUser);
          localStorage.setItem('civica_user', JSON.stringify(fetchedUser));
        })
        .catch(() => {
          // Token expiré ou invalide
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
    };
    setUser(u);
    localStorage.setItem('civica_token', jwtData.token);
    localStorage.setItem('civica_user', JSON.stringify(u));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('civica_token');
    localStorage.removeItem('civica_user');
  };

  const refreshUser = async () => {
    if (token) {
      try {
        const u = await authApi.getCurrentUser();
        setUser(u);
        localStorage.setItem('civica_user', JSON.stringify(u));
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

