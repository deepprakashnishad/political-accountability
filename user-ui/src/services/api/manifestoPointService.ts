import { apiClient } from './apiClient';
import type { ManifestoPoint } from '../../types';

function unwrapResponse<T>(res: any): T {
  if (res == null) return res as T;
  if (Array.isArray(res)) return res as unknown as T;
  if (res.data !== undefined) return res.data as T;
  return res as T;
}

export const manifestoPointService = {
  create: async (payload: Partial<ManifestoPoint>) => {
    const res = await apiClient.post<any>('/api/manifesto-points', payload);
    return unwrapResponse<ManifestoPoint>(res);
  },

  getByManifesto: async (manifestoId: string) => {
    const res = await apiClient.get<any>(`/api/manifesto-points/manifesto/${manifestoId}`);
    return unwrapResponse<ManifestoPoint[]>(res) || [];
  },

  update: async (id: string, payload: Partial<ManifestoPoint>) => {
    const res = await apiClient.put<any>(`/api/manifesto-points/${id}`, payload);
    return unwrapResponse<ManifestoPoint>(res);
  },

  delete: async (id: string) => {
    const res = await apiClient.delete<any>(`/api/manifesto-points/${id}`);
    return unwrapResponse<any>(res);
  }
};
