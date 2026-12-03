import { create } from 'zustand';
import { User } from '@/types';
import { authService } from '@/services/authService';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  setUser: (user: User) => void;
  setAccessToken: (accessToken: string) => void;
  refreshAccessToken: () => Promise<void>;
  fetchCurrentUser: () => Promise<void>;
  /**
   * Đăng xuất phía client. Truyền `true` để bỏ qua gọi `/auth/logout`
   * khi Backend đã thu hồi token sẵn (VD: ngay sau khi đổi mật khẩu).
   */
  logout: (skipServerLogout?: boolean) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: localStorage.getItem('user_info') ? JSON.parse(localStorage.getItem('user_info')!) : null,
  accessToken: localStorage.getItem('access_token'),
  refreshToken: localStorage.getItem('refresh_token'),
  isAuthenticated: !!localStorage.getItem('access_token'),
  isLoading: false,

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
    localStorage.setItem('user_info', JSON.stringify(user));
    set({ user, accessToken, refreshToken, isAuthenticated: true });
  },

  setUser: (user) => {
    localStorage.setItem('user_info', JSON.stringify(user));
    set({ user });
  },

  setAccessToken: (accessToken) => {
    localStorage.setItem('access_token', accessToken);
    set({ accessToken });
  },

  refreshAccessToken: async () => {
    const currentRefreshToken = get().refreshToken;
    if (!currentRefreshToken) {
      get().logout();
      throw new Error('No refresh token available');
    }
    try {
      const response = await authService.refreshToken(currentRefreshToken);
      if (response.success && response.data) {
        const { accessToken, refreshToken } = response.data;
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        set({ accessToken, refreshToken, isAuthenticated: true });
      } else {
        get().logout();
      }
    } catch (error) {
      get().logout();
      throw error;
    }
  },

  fetchCurrentUser: async () => {
    try {
      set({ isLoading: true });
      const response = await authService.getMe();
      if (response.success && response.data) {
        localStorage.setItem('user_info', JSON.stringify(response.data));
        set({ user: response.data, isAuthenticated: true, isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },

  logout: (skipServerLogout?: boolean) => {
    const token = get().accessToken;
    if (token && skipServerLogout !== true) {
      authService.logout().catch(() => {});
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_info');
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  },
}));
