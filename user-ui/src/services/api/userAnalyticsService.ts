import { apiClient } from './apiClient';

export interface WeeklyActivityDay {
  date: string; // ISO date
  count: number;
}

export interface UserAnalytics {
  user: any;
  agendasCreated: number;
  partiesTracked: number;
  promisesMonitored: number;
  comparisonsMade: number;
  manifestosViewed?: number;
  lastActiveAt?: string;
  weeklyActivity: WeeklyActivityDay[];
  topCategories?: string[];
}

export const userAnalyticsService = {
  getUserAnalytics: async (): Promise<UserAnalytics> => {
    return apiClient.get<UserAnalytics>('/api/politics/analytics');
  },

  trackParty: async (partyId: string) => {
    return apiClient.post(`/api/politics/analytics/track-party/${partyId}`);
  },

  untrackParty: async (partyId: string) => {
    return apiClient.delete(`/api/politics/analytics/untrack-party/${partyId}`);
  },

  monitorPromise: async (promiseId: string) => {
    return apiClient.post(`/api/politics/analytics/monitor-promise/${promiseId}`);
  },

  logComparison: async (payload: any) => {
    return apiClient.post('/api/politics/analytics/comparison', payload);
  },

  getActivityFeed: async () => {
    return apiClient.get<any[]>('/api/politics/analytics/activity');
  },

  getLeaderboard: async () => {
    return apiClient.get<any[]>('/api/politics/analytics/leaderboard');
  },
};

export default userAnalyticsService;
