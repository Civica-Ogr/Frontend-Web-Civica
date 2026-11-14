import axios from 'axios';

// En local : proxy ou backend direct sur port 8080
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour injecter automatiquement le jeton JWT si présent
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('civica_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour intercepter les erreurs 401 et déconnecter si nécessaire
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Si la requête échoue pour token expiré sur une route protégée
      const isAuthRoute = error.config?.url?.includes('/api/auth/');
      if (!isAuthRoute) {
        localStorage.removeItem('civica_token');
        localStorage.removeItem('civica_user');
      }
    }
    return Promise.reject(error);
  }
);

