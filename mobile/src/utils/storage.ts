import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'devready_access_token';
const REFRESH_TOKEN_KEY = 'devready_refresh_token';
const USER_KEY = 'devready_user_data';
const SERVER_URL_KEY = 'devready_custom_server_url';

// In-memory fallback if SecureStore is unavailable in certain environments (e.g. web preview)
const memoryStorage: Record<string, string> = {};

export const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        return localStorage.getItem(key);
      }
      return await SecureStore.getItemAsync(key);
    } catch {
      return memoryStorage[key] || null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem(key, value);
        return;
      }
      await SecureStore.setItemAsync(key, value);
    } catch {
      memoryStorage[key] = value;
    }
  },

  async deleteItem(key: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem(key);
        return;
      }
      await SecureStore.deleteItemAsync(key);
    } catch {
      delete memoryStorage[key];
    }
  },

  // High-level helpers
  async getTokens(): Promise<{ accessToken: string | null; refreshToken: string | null }> {
    const accessToken = await this.getItem(ACCESS_TOKEN_KEY);
    const refreshToken = await this.getItem(REFRESH_TOKEN_KEY);
    return { accessToken, refreshToken };
  },

  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await this.setItem(ACCESS_TOKEN_KEY, accessToken);
    await this.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },

  async clearTokens(): Promise<void> {
    await this.deleteItem(ACCESS_TOKEN_KEY);
    await this.deleteItem(REFRESH_TOKEN_KEY);
    await this.deleteItem(USER_KEY);
  },

  async getUser<T>(): Promise<T | null> {
    const json = await this.getItem(USER_KEY);
    if (!json) return null;
    try {
      return JSON.parse(json) as T;
    } catch {
      return null;
    }
  },

  async setUser<T>(user: T): Promise<void> {
    await this.setItem(USER_KEY, JSON.stringify(user));
  },

  async getServerUrl(): Promise<string | null> {
    return await this.getItem(SERVER_URL_KEY);
  },

  async setServerUrl(url: string): Promise<void> {
    await this.setItem(SERVER_URL_KEY, url);
  },
};
