import { apiClient } from './apiClient';

export interface UserStats {
  agendasCreated: number;
  partiesTracked: number;
  promisesMonitored: number;
  comparisonsMade: number;
}

export const userStatsService = {
  /**
   * GET /api/users/me/stats
   * Server should return { agendasCreated, partiesTracked, promisesMonitored, comparisonsMade }
   */
  async getMyStats(): Promise<UserStats> {
    return apiClient.get<UserStats>('/api/politics/me/stats');
  },
};

export default userStatsService;
