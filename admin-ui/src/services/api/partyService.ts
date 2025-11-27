import { apiClient } from './apiClient';

export interface PoliticalParty {
  id: string;
  name: string;
  symbol: string;
  description: string;
  foundedYear: number;
  state?: string;
  categories?: any[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePartyRequest {
  name: string;
  symbol: string;
  description: string;
  foundedYear: number;
  state?: string;
}

export interface UpdatePartyRequest {
  name?: string;
  symbol?: string;
  description?: string;
  foundedYear?: number;
  state?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export const partyService = {
  // Get all parties
  async getParties(): Promise<PoliticalParty[]> {
    const response = await apiClient.get<PoliticalParty[]>('/api/parties');
    console.log(response);
    return response;
  },

  // Get party by ID
  async getParty(id: string): Promise<PoliticalParty> {
    const response = await apiClient.get<ApiResponse<PoliticalParty>>(`/api/parties/${id}`);
    return response.data;
  },

  // Create new party
  async createParty(data: CreatePartyRequest): Promise<PoliticalParty> {
    const response = await apiClient.post<ApiResponse<PoliticalParty>>('/api/parties', data);
    return response.data;
  },

  // Update party
  async updateParty(id: string, data: UpdatePartyRequest): Promise<PoliticalParty> {
    const response = await apiClient.put<ApiResponse<PoliticalParty>>(`/api/parties/${id}`, data);
    return response.data;
  },

  // Delete party
  async deleteParty(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`/api/parties/${id}`);
  },

  // Get parties by state
  async getPartiesByState(state: string): Promise<PoliticalParty[]> {
    const response = await apiClient.get<ApiResponse<PoliticalParty[]>>(`/api/parties/state/${state}`);
    return response.data;
  },

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    const response = await apiClient.get<{ status: string }>('/api/parties/health');
    return response;
  },
};