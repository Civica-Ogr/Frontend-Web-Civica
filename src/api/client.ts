import axios from 'axios';

// En local : proxy ou backend direct sur port 8080
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour injecter automatiquement le jeton JWT si présent (isolé à l'onglet via sessionStorage)
apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('civica_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const PUBLIC_AUTH_PATHS = [
  '/api/auth/signin',
  '/api/auth/signup',
  '/api/auth/verify-email',
  '/api/auth/resend-code',
];

// Intercepteur pour intercepter les erreurs 401 et invalider immédiatement la session
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => requestUrl.includes(path));
      if (!isPublicAuth) {
        sessionStorage.removeItem('civica_token');
        sessionStorage.removeItem('civica_user');
        localStorage.removeItem('civica_token');
        localStorage.removeItem('civica_user');
        window.dispatchEvent(new Event('civica:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

