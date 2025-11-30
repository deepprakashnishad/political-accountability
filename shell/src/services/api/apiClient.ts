import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:1337';

// Extended config to allow skipping auth per-request
export interface AuthRequestConfig extends AxiosRequestConfig {
  /**
   * If true, the Authorization header will NOT be added for this request.
   */
  skipAuth?: boolean;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor: attach Authorization header unless skipAuth is set
    this.client.interceptors.request.use(
      (config) => {
        const authConfig = config as AuthRequestConfig;
        // If caller requested to skip auth for this request, do nothing
        if (authConfig.skipAuth) return config;

        // Prefer token stored in localStorage
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers = config.headers || {};
          (config.headers as any).Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Clear token and redirect to login
          localStorage.removeItem('auth_token');
          try {
            window.location.href = '/login';
          } catch (e) {
            // ignore in non-browser env
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Expose helper to set token programmatically
  setToken(token: string | null) {
    if (token) localStorage.setItem('auth_token', token);
    else localStorage.removeItem('auth_token');
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  async get<T>(url: string, config?: AuthRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AuthRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AuthRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AuthRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, config);
    return response.data;
  }
}

export const apiClient = new ApiClient();

export default apiClient;

/**
 * Returns the current Authorization header object if a token exists, otherwise null.
 * Useful for debugging or for manually inspecting what would be sent.
 */
export function getCurrentAuthHeader(): { Authorization: string } | null {
  const token = apiClient.getToken();
  if (token) return { Authorization: `Bearer ${token}` };
  return null;
}