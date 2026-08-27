import { create } from 'zustand';
import { AdminUser } from '@/types';
import axios from 'axios';

interface AdminAuthState {
  accessToken: string | null;
  refreshToken: string | null;
  admin: AdminUser | null;
  isAuthenticated: boolean;
  setAuth: (accessToken: string, refreshToken: string, admin: AdminUser) => void;
  setAdmin: (admin: AdminUser) => void;
  logout: () => void;
  refreshAccessToken: () => Promise<void>;
}

export const useAdminAuthStore = create<AdminAuthState>((set, get) => ({
  accessToken: localStorage.getItem('devready_admin_access_token'),
  refreshToken: localStorage.getItem('devready_admin_refresh_token'),
  admin: localStorage.getItem('devready_admin_profile')
    ? JSON.parse(localStorage.getItem('devready_admin_profile') || '{}')
    : null,
  isAuthenticated: Boolean(localStorage.getItem('devready_admin_access_token')),

  setAuth: (accessToken: string, refreshToken: string, admin: AdminUser) => {
    localStorage.setItem('devready_admin_access_token', accessToken);
    localStorage.setItem('devready_admin_refresh_token', refreshToken);
    localStorage.setItem('devready_admin_profile', JSON.stringify(admin));
    set({
      accessToken,
      refreshToken,
      admin,
      isAuthenticated: true,
    });
  },

  setAdmin: (admin: AdminUser) => {
    localStorage.setItem('devready_admin_profile', JSON.stringify(admin));
    set({ admin });
  },

  logout: () => {
    localStorage.removeItem('devready_admin_access_token');
    localStorage.removeItem('devready_admin_refresh_token');
    localStorage.removeItem('devready_admin_profile');
    set({
      accessToken: null,
      refreshToken: null,
      admin: null,
      isAuthenticated: false,
    });
  },

  refreshAccessToken: async () => {
    const { refreshToken } = get();
    if (!refreshToken) {
      get().logout();
      throw new Error('No refresh token available');
    }

    try {
      const response = await axios.post('/api/v1/auth/refresh', { refreshToken });
      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data.data;

      localStorage.setItem('devready_admin_access_token', newAccessToken);
      if (newRefreshToken) {
        localStorage.setItem('devready_admin_refresh_token', newRefreshToken);
      }

      set({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken || refreshToken,
        isAuthenticated: true,
      });
    } catch (error) {
      get().logout();
      throw error;
    }
  },
}));
