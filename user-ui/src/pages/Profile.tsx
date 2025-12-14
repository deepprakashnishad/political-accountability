import React, { useEffect, useState } from 'react';
import { ChildAuthClient } from '../../../shared/src/utils/authSharing';
import type { User } from '../types';
import { AnalyticsDashboard } from '../components/user/AnalyticsDashboard';

export const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'activity'>('profile');
  const [userData, setUserData] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // (analytics dashboard renders live metrics)

  const recentActivity = [
    { action: 'Created agenda', details: 'Universal Healthcare Coverage', time: '2 hours ago' },
    { action: 'Compared parties', details: 'Democratic vs Republican', time: '1 day ago' },
    { action: 'Tracked promise', details: 'Green Party - Carbon Neutral 2030', time: '2 days ago' },
    { action: 'Updated profile', details: 'Added bio information', time: '3 days ago' }
  ];

  useEffect(() => {
    let mounted = true;
    const loadCurrentUser = async () => {
      setLoadingUser(true);
      try {
        const u = await ChildAuthClient.getCurrentUser();
        if (mounted) setUserData(u);
      } catch (err) {
        // ignore - show empty state
        console.warn('Failed to get current user from parent', err);
      } finally {
        if (mounted) setLoadingUser(false);
      }
    };

    loadCurrentUser();

    // subscribe to updates
    const unsubscribe = ChildAuthClient.onAuthStateChanged((authState) => {
      if (mounted) setUserData(authState.user);
    });

    // analytics dashboard will fetch metrics itself

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  if (loadingUser) {
    return <div className="p-6 text-center">Loading profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Your Profile</h1>
          <p className="text-gray-600 mt-2">Manage your account and preferences</p>
        </div>
      </div>

      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {(userData?.name || 'U')
              .split(' ')
              .map((s) => s[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{userData?.name ?? 'Guest User'}</h2>
            <p className="text-gray-600">{userData?.email ?? '—'}</p>
            <p className="text-sm text-gray-500 mt-2">{userData?.role ? `Role: ${userData.role}` : ''}</p>
            {userData?.phone && <p className="text-sm text-gray-500">Phone: {userData.phone}</p>}
            {(userData?.area || userData?.city || userData?.state || userData?.pincode) && (
              <p className="text-sm text-gray-500">{[userData?.area, userData?.city, userData?.state, userData?.pincode].filter(Boolean).join(', ')}</p>
            )}
          </div>
          <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            Edit Profile
          </button>
        </div>
      </div>

      {/* Analytics Dashboard (live) */}
      <div>
        <AnalyticsDashboard />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'profile', label: 'Profile Settings' },
              { id: 'preferences', label: 'Preferences' },
              { id: 'activity', label: 'Recent Activity' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={userData?.name ?? ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={userData?.email ?? ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="text"
                    value={userData?.phone ?? ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location (Area/City/State)</label>
                  <input
                    type="text"
                    value={[userData?.area, userData?.city, userData?.state].filter(Boolean).join(', ') || ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
                  <input
                    type="text"
                    value={userData?.pincode ?? ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Member Since</label>
                  <input
                    type="text"
                    value={userData?.joinDate ? new Date(userData.joinDate as any).toLocaleDateString() : ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>
              </div>

              {/* Bio (optional) */}
              <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                Save Changes
              </button>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  { label: 'Email notifications', description: 'Receive updates about tracked promises' },
                  { label: 'Push notifications', description: 'Get alerts on your device' },
                  { label: 'Weekly digest', description: 'Summary of political updates' },
                  { label: 'Party updates', description: 'When parties publish new manifestos' }
                ].map(pref => (
                  <div key={pref.label} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">{pref.label}</div>
                      <div className="text-sm text-gray-600">{pref.description}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{activity.action}</div>
                      <div className="text-sm text-gray-600">{activity.details}</div>
                    </div>
                    <div className="text-sm text-gray-500">{activity.time}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};