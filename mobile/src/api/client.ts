import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { API_CONFIG } from '../config/apiConfig';
import { storage } from '../utils/storage';

class ApiService {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: any) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.defaultBaseUrl,
      timeout: API_CONFIG.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.initCustomBaseUrl();
    this.setupInterceptors();
  }

  private async initCustomBaseUrl() {
    const customUrl = await storage.getServerUrl();
    if (customUrl) {
      this.client.defaults.baseURL = customUrl;
    }
  }

  public setBaseUrl(newUrl: string) {
    this.client.defaults.baseURL = newUrl;
  }

  public getBaseUrl(): string {
    return this.client.defaults.baseURL || API_CONFIG.defaultBaseUrl;
  }

  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token!);
      }
    });
    this.failedQueue = [];
  }

  private setupInterceptors() {
    // Request Interceptor: Attach Access Token
    this.client.interceptors.request.use(
      async (config) => {
        const { accessToken } = await storage.getTokens();
        if (accessToken && config.headers) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response Interceptor: Handle Token Refresh on 401
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return this.client(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const { refreshToken } = await storage.getTokens();
            if (!refreshToken) {
              await storage.clearTokens();
              return Promise.reject(error);
            }

            const refreshResponse = await axios.post(
              `${this.getBaseUrl()}${API_CONFIG.endpoints.auth.refresh}`,
              { refreshToken }
            );

            const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
              refreshResponse.data.data;

            await storage.setTokens(newAccessToken, newRefreshToken);
            this.processQueue(null, newAccessToken);

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return this.client(originalRequest);
          } catch (refreshErr) {
            this.processQueue(refreshErr, null);
            await storage.clearTokens();
            return Promise.reject(refreshErr);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  public getInstance(): AxiosInstance {
    return this.client;
  }
}

export const apiService = new ApiService();
export const apiClient = apiService.getInstance();
