import { apiClient } from './apiClient';
import { PoliticalParty } from '../../types';

function unwrapResponse<T>(res: any): T {
  // Backend sometimes returns raw array/object, sometimes wraps in { data }
  if (res == null) return res as T;
  if (Array.isArray(res)) return res as unknown as T;
  if (res.data !== undefined) return res.data as T;
  return res as T;
}

export const partyService = {
  // Get all parties
  getParties: async (): Promise<PoliticalParty[]> => {
    const response = await apiClient.get<any>('/api/parties');
    return unwrapResponse<PoliticalParty[]>(response) || [];
  },

  // Get party by ID
  getParty: async (id: string): Promise<PoliticalParty> => {
    const response = await apiClient.get<any>(`/api/parties/${id}`);
    return unwrapResponse<PoliticalParty>(response) as PoliticalParty;
  },

  // Get parties by state
  getPartiesByState: async (state: string): Promise<PoliticalParty[]> => {
    const response = await apiClient.get<any>(`/api/parties/state/${state}`);
    return unwrapResponse<PoliticalParty[]>(response) || [];
  },

  // Get parties by category
  getPartiesByCategory: async (categoryId: string): Promise<PoliticalParty[]> => {
    const response = await apiClient.get<any>(`/api/parties/category/${categoryId}`);
    return unwrapResponse<PoliticalParty[]>(response) || [];
  },
};