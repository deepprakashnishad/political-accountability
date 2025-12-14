import { apiClient } from './apiClient';
import type { Category } from '../../types';

function unwrapResponse<T>(res: any): T {
  if (res == null) return res as T;
  if (Array.isArray(res)) return res as unknown as T;
  if (res.data !== undefined) return res.data as T;
  return res as T;
}

export const categoryService = {
  getAll: async (): Promise<Category[]> => {
    const res = await apiClient.get<any>('/api/categories');
    return unwrapResponse<Category[]>(res) || [];
  },

  getById: async (id: string): Promise<Category | null> => {
    const res = await apiClient.get<any>(`/api/categories/${id}`);
    return unwrapResponse<Category>(res) || null;
  },

  getByType: async (type: string): Promise<Category[]> => {
    const res = await apiClient.get<any>(`/api/categories/type/${type}`);
    return unwrapResponse<Category[]>(res) || [];
  },

  getByLanguage: async (language: string): Promise<Category[]> => {
    const res = await apiClient.get<any>(`/api/categories/language/${language}`);
    return unwrapResponse<Category[]>(res) || [];
  }
};
