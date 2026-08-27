import { apiClient } from '@/config/axiosClient';
import { ApiResponse, AdminUser } from '@/types';

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AdminUser;
}

export const adminAuthService = {
  async login(payload: AdminLoginRequest): Promise<ApiResponse<AdminLoginResponse>> {
    return apiClient.post('/auth/login', payload);
  },

  async getProfile(): Promise<ApiResponse<AdminUser>> {
    return apiClient.get('/auth/me');
  },

  async logout(): Promise<ApiResponse<void>> {
    return apiClient.post('/auth/logout');
  }
};
