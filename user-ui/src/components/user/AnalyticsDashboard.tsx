import React from 'react';
import { useAnalytics } from './../../services/hooks/useAnalytics';

export const AnalyticsDashboard: React.FC = () => {
  const { analytics, loading, getEngagementScore, getWeeklyStreak } = useAnalytics();

  if (loading) {
    return <div>Loading analytics...</div>;
  }

  if (!analytics) {
    return <div>No analytics data available</div>;
  }

  const engagementScore = getEngagementScore();
  const weeklyStreak = getWeeklyStreak();

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      <div className="bg-white p-4 rounded-lg shadow text-center">
        <div className="text-2xl font-bold text-blue-600">{analytics.agendasCreated}</div>
        <div className="text-sm text-gray-600">Agendas Created</div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow text-center">
        <div className="text-2xl font-bold text-green-600">{analytics.partiesTracked}</div>
        <div className="text-sm text-gray-600">Parties Tracked</div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow text-center">
        <div className="text-2xl font-bold text-purple-600">{analytics.promisesMonitored}</div>
        <div className="text-sm text-gray-600">Promises Monitored</div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow text-center">
        <div className="text-2xl font-bold text-orange-600">{analytics.comparisonsMade}</div>
        <div className="text-sm text-gray-600">Comparisons Made</div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow text-center">
        <div className="text-2xl font-bold text-indigo-600">{engagementScore}</div>
        <div className="text-sm text-gray-600">Engagement Score</div>
      </div>
      
      {/* Weekly streak */}
      <div className="col-span-2 md:col-span-5 bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-2">Weekly Activity Streak: {weeklyStreak} days</h3>
        <div className="flex space-x-2">
          {analytics.weeklyActivity.map((day, index) => (
            <div key={index} className="flex-1 text-center">
              <div className={`h-8 rounded ${day.count > 0 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
              <div className="text-xs mt-1">{day.date.split('-')[2]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};