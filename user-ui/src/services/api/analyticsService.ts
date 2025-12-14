import { apiClient } from './apiClient';

export interface UserAnalytics {
  agendasCreated: number;
  partiesTracked: number;
  promisesMonitored: number;
  comparisonsMade: number;
  manifestosViewed: number;
  weeklyActivity: Array<{
    date: string;
    count: number;
  }>;
  topCategories: string[];
  trackedParties: Array<{
    id: string;
    name: string;
    symbol: string;
  }>;
  monitoredPromises: Array<{
    id: string;
    title: string;
    status: string;
  }>;
  lastActiveAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityId?: string;
  message: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface LeaderboardUser {
  userId: string;
  userName: string;
  agendasCreated: number;
  partiesTracked: number;
  promisesMonitored: number;
  comparisonsMade: number;
  score: number;
}

export interface TrackPartyRequest {
  partyId: string;
}

export interface MonitorPromiseRequest {
  promiseId: string;
}

export interface LogComparisonRequest {
  agendaId: string;
  partyId: string;
}

export interface ActivityFeedResponse {
  activities: ActivityLog[];
  total: number;
}

export const analyticsService = {
  // Get user's analytics summary
  async getUserAnalytics(): Promise<UserAnalytics> {
    try {
      const response = await apiClient.get<UserAnalytics>('/api/analytics/user');
      return response;
    } catch (error) {
      console.error('Failed to fetch user analytics:', error);
      // Return default values if API fails
      return {
        agendasCreated: 0,
        partiesTracked: 0,
        promisesMonitored: 0,
        comparisonsMade: 0,
        manifestosViewed: 0,
        weeklyActivity: [],
        topCategories: [],
        trackedParties: [],
        monitoredPromises: [],
        lastActiveAt: new Date().toISOString()
      };
    }
  },

  // Track a political party
  async trackParty(partyId: string): Promise<boolean> {
    try {
      await apiClient.post(`/api/analytics/parties/${partyId}/track`);
      
      // Update local storage cache
      const trackedParties = JSON.parse(localStorage.getItem('trackedParties') || '[]');
      if (!trackedParties.includes(partyId)) {
        trackedParties.push(partyId);
        localStorage.setItem('trackedParties', JSON.stringify(trackedParties));
      }
      
      return true;
    } catch (error) {
      console.error('Failed to track party:', error);
      return false;
    }
  },

  // Untrack a political party
  async untrackParty(partyId: string): Promise<boolean> {
    try {
      await apiClient.post(`/api/analytics/parties/${partyId}/untrack`);
      
      // Update local storage cache
      const trackedParties = JSON.parse(localStorage.getItem('trackedParties') || '[]');
      const updatedParties = trackedParties.filter((id: string) => id !== partyId);
      localStorage.setItem('trackedParties', JSON.stringify(updatedParties));
      
      return true;
    } catch (error) {
      console.error('Failed to untrack party:', error);
      return false;
    }
  },

  // Check if party is being tracked
  isPartyTracked(partyId: string): boolean {
    const trackedParties = JSON.parse(localStorage.getItem('trackedParties') || '[]');
    return trackedParties.includes(partyId);
  },

  // Monitor a manifesto promise
  async monitorPromise(promiseId: string): Promise<boolean> {
    try {
      await apiClient.post(`/api/analytics/promises/${promiseId}/monitor`);
      
      // Update local storage cache
      const monitoredPromises = JSON.parse(localStorage.getItem('monitoredPromises') || '[]');
      if (!monitoredPromises.includes(promiseId)) {
        monitoredPromises.push(promiseId);
        localStorage.setItem('monitoredPromises', JSON.stringify(monitoredPromises));
      }
      
      return true;
    } catch (error) {
      console.error('Failed to monitor promise:', error);
      return false;
    }
  },

  // Unmonitor a manifesto promise
  async unmonitorPromise(promiseId: string): Promise<boolean> {
    try {
      await apiClient.post(`/api/analytics/promises/${promiseId}/unmonitor`);
      
      // Update local storage cache
      const monitoredPromises = JSON.parse(localStorage.getItem('monitoredPromises') || '[]');
      const updatedPromises = monitoredPromises.filter((id: string) => id !== promiseId);
      localStorage.setItem('monitoredPromises', JSON.stringify(updatedPromises));
      
      return true;
    } catch (error) {
      console.error('Failed to unmonitor promise:', error);
      return false;
    }
  },

  // Check if promise is being monitored
  isPromiseMonitored(promiseId: string): boolean {
    const monitoredPromises = JSON.parse(localStorage.getItem('monitoredPromises') || '[]');
    return monitoredPromises.includes(promiseId);
  },

  // Log a comparison action
  async logComparison(agendaId: string, partyId: string): Promise<boolean> {
    try {
      await apiClient.post('/api/analytics/comparisons/log', {
        agendaId,
        partyId
      });
      return true;
    } catch (error) {
      console.error('Failed to log comparison:', error);
      return false;
    }
  },

  // Log generic activity (views, votes, etc.)
  async logActivity(
    action: string, 
    entityType?: string, 
    entityId?: string,
    metadata?: Record<string, any>
  ): Promise<boolean> {
    try {
      // Don't log if user is not authenticated
      const token = localStorage.getItem('auth_token');
      if (!token) return false;

      // Use beacon API for page visibility actions to ensure logging even if page closes
      if (action.startsWith('view_') && navigator.sendBeacon) {
        const data = new FormData();
        data.append('action', action);
        if (entityType) data.append('entityType', entityType);
        if (entityId) data.append('entityId', entityId);
        if (metadata) data.append('metadata', JSON.stringify(metadata));
        
        return navigator.sendBeacon('/api/analytics/activities/log', data);
      }

      // Use regular API for other actions
      await apiClient.post('/api/analytics/activities/log', {
        action,
        entityType,
        entityId,
        metadata
      });
      
      return true;
    } catch (error) {
      // Silently fail for analytics - don't break user experience
      console.debug('Analytics logging failed:', error);
      return false;
    }
  },

  // Get user's activity feed
  async getActivityFeed(page = 1, limit = 20): Promise<ActivityFeedResponse> {
    try {
      const response = await apiClient.get<ActivityFeedResponse>(
        `/api/analytics/activities/feed?page=${page}&limit=${limit}`
      );
      return response;
    } catch (error) {
      console.error('Failed to fetch activity feed:', error);
      return { activities: [], total: 0 };
    }
  },

  // Get leaderboard
  async getLeaderboard(period: 'weekly' | 'monthly' = 'weekly', limit = 10): Promise<LeaderboardUser[]> {
    try {
      const response = await apiClient.get<LeaderboardUser[]>(
        `/api/analytics/leaderboard?period=${period}&limit=${limit}`
      );
      return response;
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
      return [];
    }
  },

  // Get user's tracked parties
  async getTrackedParties(): Promise<Array<{id: string; name: string}>> {
    try {
      const analytics = await this.getUserAnalytics();
      return analytics.trackedParties;
    } catch (error) {
      console.error('Failed to fetch tracked parties:', error);
      return [];
    }
  },

  // Get user's monitored promises
  async getMonitoredPromises(): Promise<Array<{id: string; title: string; status: string}>> {
    try {
      const analytics = await this.getUserAnalytics();
      return analytics.monitoredPromises;
    } catch (error) {
      console.error('Failed to fetch monitored promises:', error);
      return [];
    }
  },

  // Batch log multiple activities (for offline support)
  async batchLogActivities(activities: Array<{
    action: string;
    entityType?: string;
    entityId?: string;
    metadata?: Record<string, any>;
    timestamp: string;
  }>): Promise<boolean> {
    try {
      await apiClient.post('/api/analytics/activities/batch', { activities });
      
      // Clear local storage after successful sync
      localStorage.removeItem('pendingAnalytics');
      
      return true;
    } catch (error) {
      console.error('Failed to batch log activities:', error);
      
      // Store pending activities for retry
      const pending = JSON.parse(localStorage.getItem('pendingAnalytics') || '[]');
      pending.push(...activities);
      localStorage.setItem('pendingAnalytics', JSON.stringify(pending.slice(-100))); // Keep last 100
      
      return false;
    }
  },

  // Retry pending analytics (call on app start)
  async retryPendingAnalytics(): Promise<void> {
    const pending = JSON.parse(localStorage.getItem('pendingAnalytics') || '[]');
    if (pending.length > 0) {
      const success = await this.batchLogActivities(pending);
      if (success) {
        console.log(`Successfully synced ${pending.length} pending analytics`);
      }
    }
  },

  // Calculate engagement score locally
  calculateEngagementScore(analytics: Partial<UserAnalytics>): number {
    return (
      (analytics.agendasCreated || 0) * 10 +
      (analytics.partiesTracked || 0) * 5 +
      (analytics.promisesMonitored || 0) * 3 +
      (analytics.comparisonsMade || 0) * 7 +
      (analytics.manifestosViewed || 0) * 1
    );
  },

  // Get user's weekly activity streak
  getWeeklyActivityStreak(weeklyActivity: Array<{date: string; count: number}>): number {
    if (!weeklyActivity || weeklyActivity.length === 0) return 0;
    
    let streak = 0;
    let currentDate = new Date();

    // Check consecutive days starting from today
    for (let i = 0; i < 7; i++) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const hasActivity = weeklyActivity.some(a => a.date === dateStr && a.count > 0);

      if (hasActivity) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }
};