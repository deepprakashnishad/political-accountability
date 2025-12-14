import { apiClient } from './apiClient';

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface DashboardStats {
  totalParties: number;
  activeParties: number;
  inactiveParties: number;
  activeCampaigns: number;
  totalManifestos: number;
  totalCandidates: number;
  upcomingElections: number;
};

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
  logoUrl?: string;
  website?: string;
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
    const response = await apiClient.get<ApiResponse<PoliticalParty[]>>('/api/parties');
    console.log('Fetched parties:', response);
    return response.data;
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
    const response = await apiClient.get<{ status: string }>('/api/health');
    return response;
  },

  // Get dashboard stats
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await apiClient.get<ApiResponse<DashboardStats>>('/api/admin/dashboard-stats');
    return response.data;
  },
};