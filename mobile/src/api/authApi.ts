import { apiClient } from './client';
import { API_CONFIG } from '../config/apiConfig';
import { User, LoginResponse } from '../types';

export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const res = await apiClient.post(API_CONFIG.endpoints.auth.login, { email, password });
    return res.data?.data || res.data;
  },

  register: async (fullName: string, email: string, password: string): Promise<LoginResponse> => {
    const res = await apiClient.post(API_CONFIG.endpoints.auth.register, {
      fullName,
      email,
      password,
      role: 'CANDIDATE',
    });
    return res.data?.data || res.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const res = await apiClient.get(API_CONFIG.endpoints.auth.me);
    return res.data?.data || res.data;
  },
};
