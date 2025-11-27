import { apiClient } from './apiClient';
import { PoliticalParty, ApiResponse } from '../../types';

export const partyService = {
  // Get all parties
  getParties: async (): Promise<PoliticalParty[]> => {
    const response = await apiClient.get<ApiResponse<PoliticalParty[]>>('/api/parties');
    return response.data;
  },

  // Get party by ID
  getParty: async (id: string): Promise<PoliticalParty> => {
    const response = await apiClient.get<ApiResponse<PoliticalParty>>(`/api/parties/${id}`);
    return response.data;
  },

  // Get parties by state
  getPartiesByState: async (state: string): Promise<PoliticalParty[]> => {
    const response = await apiClient.get<ApiResponse<PoliticalParty[]>>(`/api/parties/state/${state}`);
    return response.data;
  },

  // Get parties by category
  getPartiesByCategory: async (categoryId: string): Promise<PoliticalParty[]> => {
    const response = await apiClient.get<ApiResponse<PoliticalParty[]>>(`/api/parties/category/${categoryId}`);
    return response.data;
  },
};