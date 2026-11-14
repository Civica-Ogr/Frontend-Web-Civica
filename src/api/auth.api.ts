import { apiClient } from './client';
import {
  JwtResponse,
  LoginRequest,
  SignupRequest,
  VerifyEmailRequest,
  ResendCodeRequest,
  Utilisateur,
} from '../types';

export const authApi = {
  signin: async (data: LoginRequest): Promise<JwtResponse> => {
    const res = await apiClient.post<JwtResponse>('/api/auth/signin', data);
    return res.data;
  },

  signup: async (data: SignupRequest): Promise<{ message: string }> => {
    const res = await apiClient.post<{ message: string }>('/api/auth/signup', data);
    return res.data;
  },

  verifyEmail: async (data: VerifyEmailRequest): Promise<JwtResponse> => {
    const res = await apiClient.post<JwtResponse>('/api/auth/verify-email', data);
    return res.data;
  },

  resendCode: async (data: ResendCodeRequest): Promise<{ message: string }> => {
    const res = await apiClient.post<{ message: string }>('/api/auth/resend-code', data);
    return res.data;
  },

  getCurrentUser: async (): Promise<Utilisateur> => {
    const res = await apiClient.get<Utilisateur>('/api/auth/me');
    return res.data;
  },
};

