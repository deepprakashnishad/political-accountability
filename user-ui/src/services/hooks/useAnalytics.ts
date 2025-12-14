import { useCallback, useEffect, useState } from 'react';
import { userAnalyticsService, UserAnalytics } from '../api/userAnalyticsService';

export function useAnalytics() {
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await userAnalyticsService.getUserAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.warn('Failed to load analytics', err);
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const trackParty = useCallback(async (partyId: string) => {
    await userAnalyticsService.trackParty(partyId);
    // optimistic refresh
    await load();
  }, [load]);

  const untrackParty = useCallback(async (partyId: string) => {
    await userAnalyticsService.untrackParty(partyId);
    await load();
  }, [load]);

  const monitorPromise = useCallback(async (promiseId: string) => {
    await userAnalyticsService.monitorPromise(promiseId);
    await load();
  }, [load]);

  const logComparison = useCallback(async (payload: any) => {
    await userAnalyticsService.logComparison(payload);
    await load();
  }, [load]);

  const getActivityFeed = useCallback(async () => {
    return userAnalyticsService.getActivityFeed();
  }, []);

  const getLeaderboard = useCallback(async () => {
    return userAnalyticsService.getLeaderboard();
  }, []);

  const isPartyTracked = useCallback((partyId?: string) => {
    if (!analytics) return false;
    // analytics may have trackedParties populated as array of ids or objects
    const tracked = (analytics as any).trackedParties || [];
    return tracked.some((p: any) => p === partyId || p.id === partyId || p._id === partyId);
  }, [analytics]);

  const getEngagementScore = useCallback(() => {
    if (!analytics) return 0;
    // simple weighted score
    const score = (analytics.agendasCreated * 2) + (analytics.partiesTracked * 3) + (analytics.promisesMonitored * 1) + (analytics.comparisonsMade * 2);
    return Math.min(100, Math.round(score));
  }, [analytics]);

  const getWeeklyStreak = useCallback(() => {
    if (!analytics) return 0;
    const days = analytics.weeklyActivity || [];
    // count consecutive days from end where count > 0
    let streak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) streak++; else break;
    }
    return streak;
  }, [analytics]);

  return {
    analytics,
    loading,
    load,
    trackParty,
    untrackParty,
    monitorPromise,
    logComparison,
    getActivityFeed,
    getLeaderboard,
    isPartyTracked,
    getEngagementScore,
    getWeeklyStreak,
  };
}

export default useAnalytics;
