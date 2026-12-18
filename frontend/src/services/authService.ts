import { apiClient } from '@/config/axiosClient';
import { ApiResponse, User } from '@/types';

export interface RegisterPayload {
  fullName: string;
  email: string;
  password?: string;
}

export interface LoginPayload {
  email: string;
  password?: string;
}

export interface AuthResponseData {
  tokenType: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

export interface TokenRefreshResponseData {
  tokenType: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export const authService = {
  async register(data: RegisterPayload): Promise<ApiResponse<User>> {
    return apiClient.post('/auth/register', data);
  },

  async login(data: LoginPayload): Promise<ApiResponse<AuthResponseData>> {
    return apiClient.post('/auth/login', data);
  },

  async loginWithGoogle(idToken: string): Promise<ApiResponse<AuthResponseData>> {
    return apiClient.post('/auth/google', { idToken });
  },

  async verifyEmail(token: string): Promise<ApiResponse<void>> {
    return apiClient.post(`/auth/verify-email?token=${token}`);
  },

  async verifyOtp(email: string, otp: string): Promise<ApiResponse<void>> {
    return apiClient.post('/auth/verify-otp', { email, otp });
  },

  async resendVerification(email: string): Promise<ApiResponse<void>> {
    return apiClient.post(`/auth/resend-verification?email=${email}`);
  },

  async forgotPassword(email: string): Promise<ApiResponse<void>> {
    return apiClient.post('/auth/forgot-password', { email });
  },

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<void>> {
    return apiClient.post('/auth/reset-password', { token, newPassword });
  },

  async changePassword(currentPassword: string | undefined, newPassword: string): Promise<ApiResponse<void>> {
    return apiClient.put('/auth/change-password', { currentPassword, newPassword });
  },

  async refreshToken(refreshToken: string): Promise<ApiResponse<TokenRefreshResponseData>> {
    return apiClient.post('/auth/refresh-token', { refreshToken });
  },

  async logout(): Promise<ApiResponse<void>> {
    return apiClient.post('/auth/logout');
  },

  async getMe(): Promise<ApiResponse<User>> {
    return apiClient.get('/auth/me');
  },
};
