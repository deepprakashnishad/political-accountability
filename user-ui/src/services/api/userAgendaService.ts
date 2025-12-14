import { apiClient } from './apiClient';
import type { UserAgenda as UA } from '../../types';

function unwrapResponse<T>(res: any): T {
  if (res == null) return res as T;
  if (Array.isArray(res)) return res as unknown as T;
  if (res.data !== undefined) return res.data as T;
  return res as T;
}

export const userAgendaService = {
  create: async (payload: Partial<UA>) => {
    const res = await apiClient.post<any>('/api/user-agendas', payload);
    return unwrapResponse<UA>(res);
  },

  getAll: async () => {
    const res = await apiClient.get<any>('/api/user-agendas');
    return unwrapResponse<UA[]>(res) || [];
  },

  getById: async (id: string) => {
    const res = await apiClient.get<any>(`/api/user-agendas/${id}`);
    return unwrapResponse<UA>(res);
  },

  update: async (id: string, payload: Partial<UA>) => {
    const res = await apiClient.put<any>(`/api/user-agendas/${id}`, payload);
    return unwrapResponse<UA>(res);
  },

  delete: async (id: string) => {
    const res = await apiClient.delete<any>(`/api/user-agendas/${id}`);
    return unwrapResponse<any>(res);
  },

  findByPosition: async (position: string) => {
    const res = await apiClient.get<any>(`/api/user-agendas/position/${position}`);
    return unwrapResponse<UA[]>(res) || [];
  },

  findByAgenda: async (agendaId: string) => {
    const res = await apiClient.get<any>(`/api/user-agendas/agenda/${agendaId}`);
    return unwrapResponse<UA[]>(res) || [];
  }
};
