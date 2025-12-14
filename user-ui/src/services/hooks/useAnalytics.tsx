import { useCallback, useEffect, useState } from 'react';
import { UserAnalytics, ActivityLog, analyticsService } from './../api/analyticsService';

export const useAnalytics = () => {
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load analytics on mount
  useEffect(() => {
    loadAnalytics();
    
    // Retry any pending analytics
    analyticsService.retryPendingAnalytics();
    
    // Log app start
    analyticsService.logActivity('app_start');
    
    // Log page visibility changes
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        analyticsService.logActivity('app_resume');
      } else {
        analyticsService.logActivity('app_pause');
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await analyticsService.getUserAnalytics();
      setAnalytics(data);
      setError(null);
    } catch (err) {
      setError('Failed to load analytics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refreshAnalytics = () => {
    loadAnalytics();
  };

  const trackView = useCallback((entityType: string, entityId: string) => {
    analyticsService.logActivity(`view_${entityType}`, entityType, entityId);
  }, []);

  const trackInteraction = useCallback((
    action: string, 
    entityType: string, 
    entityId: string,
    metadata?: Record<string, any>
  ) => {
    analyticsService.logActivity(action, entityType, entityId, metadata);
  }, []);

  const trackParty = useCallback(async (partyId: string) => {
    const success = await analyticsService.trackParty(partyId);
    if (success) {
      refreshAnalytics();
    }
    return success;
  }, []);

  const untrackParty = useCallback(async (partyId: string) => {
    const success = await analyticsService.untrackParty(partyId);
    if (success) {
      refreshAnalytics();
    }
    return success;
  }, []);

  const monitorPromise = useCallback(async (promiseId: string) => {
    const success = await analyticsService.monitorPromise(promiseId);
    if (success) {
      refreshAnalytics();
    }
    return success;
  }, []);

  const unmonitorPromise = useCallback(async (promiseId: string) => {
    const success = await analyticsService.unmonitorPromise(promiseId);
    if (success) {
      refreshAnalytics();
    }
    return success;
  }, []);

  const logComparison = useCallback(async (agendaId: string, partyId: string) => {
    const success = await analyticsService.logComparison(agendaId, partyId);
    if (success) {
      refreshAnalytics();
    }
    return success;
  }, []);

  const getEngagementScore = useCallback(() => {
    if (!analytics) return 0;
    return analyticsService.calculateEngagementScore(analytics);
  }, [analytics]);

  const getWeeklyStreak = useCallback(() => {
    if (!analytics) return 0;
    return analyticsService.getWeeklyActivityStreak(analytics.weeklyActivity);
  }, [analytics]);

  return {
    analytics,
    loading,
    error,
    refreshAnalytics,
    trackView,
    trackInteraction,
    trackParty,
    untrackParty,
    monitorPromise,
    unmonitorPromise,
    logComparison,
    getEngagementScore,
    getWeeklyStreak,
    isPartyTracked: analyticsService.isPartyTracked,
    isPromiseMonitored: analyticsService.isPromiseMonitored
  };
};

// Hook for activity feed
export const useActivityFeed = (page = 1, limit = 20) => {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadActivityFeed();
  }, [page]);

  const loadActivityFeed = async () => {
    try {
      setLoading(true);
      const response = await analyticsService.getActivityFeed(page, limit);
      setActivities(response.activities);
      setTotal(response.total);
      setError(null);
    } catch (err) {
      setError('Failed to load activity feed');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    loadActivityFeed();
  };

  return {
    activities,
    total,
    loading,
    error,
    refresh
  };
};

// Hook for leaderboard
export const useLeaderboard = (period: 'weekly' | 'monthly' = 'weekly', limit = 10) => {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLeaderboard();
  }, [period]);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const data = await analyticsService.getLeaderboard(period, limit);
      setLeaderboard(data);
      setError(null);
    } catch (err) {
      setError('Failed to load leaderboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    loadLeaderboard();
  };

  return {
    leaderboard,
    loading,
    error,
    refresh
  };
};