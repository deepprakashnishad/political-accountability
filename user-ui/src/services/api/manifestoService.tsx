import { apiClient } from './apiClient';
import { Manifesto } from '../../types';

function unwrapResponse<T>(res: any): T {
  if (res == null) return res as T;
  if (Array.isArray(res)) return res as unknown as T;
  if (res.data !== undefined) return res.data as T;
  return res as T;
}

export const manifestoService = {
  getManifestos: async (): Promise<Manifesto[]> => {
    const res = await apiClient.get<any>('/api/manifestos');
    return unwrapResponse<Manifesto[]>(res) || [];
  },

  getManifesto: async (id: string): Promise<Manifesto> => {
    const res = await apiClient.get<any>(`/api/manifestos/${id}`);
    return unwrapResponse<Manifesto>(res) as Manifesto;
  },

  getByParty: async (partyId: string): Promise<Manifesto[]> => {
    const res = await apiClient.get<any>(`/api/manifestos/party/${partyId}`);
    return unwrapResponse<Manifesto[]>(res) || [];
  },

  getByCampaign: async (campaignId: string): Promise<Manifesto[]> => {
    const res = await apiClient.get<any>(`/api/manifestos/campaign/${campaignId}`);
    return unwrapResponse<Manifesto[]>(res) || [];
  },

  getByLanguage: async (language: string): Promise<Manifesto[]> => {
    const res = await apiClient.get<any>(`/api/manifestos/language/${language}`);
    return unwrapResponse<Manifesto[]>(res) || [];
  },

  getTranslatedContent: async (id: string, language: string) => {
    const res = await apiClient.get<any>(`/api/manifestos/${id}/translated/${language}`);
    return unwrapResponse<any>(res);
  },

  create: async (payload: Partial<Manifesto>) => {
    const res = await apiClient.post<any>('/api/manifestos', payload);
    return unwrapResponse<Manifesto>(res);
  },

  update: async (id: string, payload: Partial<Manifesto>) => {
    const res = await apiClient.put<any>(`/api/manifestos/${id}`, payload);
    return unwrapResponse<Manifesto>(res);
  },

  delete: async (id: string) => {
    const res = await apiClient.delete<any>(`/api/manifestos/${id}`);
    return unwrapResponse<any>(res);
  }
};
