import { create } from 'zustand';
import { User } from '../types';
import { storage } from '../utils/storage';
import { apiService, apiClient } from '../api/client';
import { API_CONFIG } from '../config/apiConfig';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  serverUrl: string;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  setServerUrl: (url: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  serverUrl: API_CONFIG.defaultBaseUrl,

  checkAuthStatus: async () => {
    try {
      set({ isLoading: true });
      const savedServerUrl = await storage.getServerUrl();
      if (savedServerUrl) {
        apiService.setBaseUrl(savedServerUrl);
        set({ serverUrl: savedServerUrl });
      }

      const { accessToken } = await storage.getTokens();
      const cachedUser = await storage.getUser<User>();

      if (accessToken && cachedUser) {
        set({ user: cachedUser, isAuthenticated: true });
        // Validate with backend in background
        try {
          const res = await apiClient.get(API_CONFIG.endpoints.auth.me);
          if (res.data?.data) {
            const freshUser = res.data.data;
            await storage.setUser(freshUser);
            set({ user: freshUser });
          }
        } catch {
          // Keep cached user if offline or temporarily unreachable
        }
      } else {
        set({ user: null, isAuthenticated: false });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    const res = await apiClient.post(API_CONFIG.endpoints.auth.login, {
      email,
      password,
    });

    const responseData = res.data?.data || res.data;
    const { user, accessToken, refreshToken } = responseData;

    await storage.setTokens(accessToken, refreshToken);
    await storage.setUser(user);

    set({ user, isAuthenticated: true });
  },

  register: async (fullName: string, email: string, password: string) => {
    const res = await apiClient.post(API_CONFIG.endpoints.auth.register, {
      fullName,
      email,
      password,
      role: 'CANDIDATE',
    });

    const responseData = res.data?.data || res.data;
    if (responseData?.accessToken) {
      const { user, accessToken, refreshToken } = responseData;
      await storage.setTokens(accessToken, refreshToken);
      await storage.setUser(user);
      set({ user, isAuthenticated: true });
    }
  },

  logout: async () => {
    await storage.clearTokens();
    set({ user: null, isAuthenticated: false });
  },

  setServerUrl: async (url: string) => {
    const formattedUrl = url.trim().replace(/\/+$/, '');
    await storage.setServerUrl(formattedUrl);
    apiService.setBaseUrl(formattedUrl);
    set({ serverUrl: formattedUrl });
  },
}));
