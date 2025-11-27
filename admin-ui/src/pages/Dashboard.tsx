import React from 'react';
import { useParties } from '../services/hooks/useAdminParties';
import { config } from '../services/config';

export const Dashboard: React.FC = () => {
  const { data: parties, isLoading, error, refetch } = useParties();

  const handleHealthCheck = async () => {
    try {
      // This would be your actual health check endpoint
      console.log('Health check for:', config.api.baseUrl);
      alert(`API Base URL: ${config.api.baseUrl}\nEnvironment: ${config.app.env}`);
    } catch (err) {
      console.error('Health check failed:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <div className="text-red-600 text-lg">❌</div>
          <h3 className="text-red-800 font-medium ml-2">Connection Error</h3>
        </div>
        <p className="text-red-600 mb-4">
          Failed to connect to backend at: <code className="bg-red-100 px-2 py-1 rounded">{config.api.baseUrl}</code>
        </p>
        <div className="text-sm text-red-700 space-y-2">
          <p><strong>Error details:</strong> {(error as any)?.message || 'Unknown error'}</p>
          <p><strong>Environment:</strong> {config.app.env}</p>
          <p><strong>Make sure:</strong></p>
          <ul className="list-disc list-inside ml-4">
            <li>Backend server is running on port 1337</li>
            <li>CORS is configured in Sails.js</li>
            <li>API endpoints are accessible</li>
          </ul>
        </div>
        <button
          onClick={() => refetch()}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Environment Banner */}
      {config.app.env !== 'production' && (
        <div className={`p-4 rounded-lg border ${
          config.app.env === 'development' 
            ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
            : 'bg-blue-50 border-blue-200 text-blue-800'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <strong>Environment:</strong> {config.app.env.toUpperCase()} | 
              <strong> API:</strong> {config.api.baseUrl}
            </div>
            <button
              onClick={handleHealthCheck}
              className="px-3 py-1 text-sm bg-white rounded border hover:shadow-sm transition-shadow"
            >
              Test Connection
            </button>
          </div>
        </div>
      )}

      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Manage political parties, campaigns, and manifestos
          </p>
        </div>
        <div className="text-right text-sm text-gray-500">
          <div>Connected to: {parties?.length || 0} parties</div>
          <div>Environment: {config.app.env}</div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <span className="text-2xl">🏛️</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{parties?.length || 0}</h3>
              <p className="text-gray-600">Political Parties</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <span className="text-2xl">📊</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">0</h3>
              <p className="text-gray-600">Active Campaigns</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <span className="text-2xl">📋</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">0</h3>
              <p className="text-gray-600">Manifestos</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Parties */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Recent Political Parties</h2>
        </div>
        <div className="p-6">
          {parties && parties.length > 0 ? (
            <div className="space-y-4">
              {parties.slice(0, 5).map((party) => (
                <div key={party.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">{party.name}</h3>
                    <p className="text-sm text-gray-600">
                      Founded: {party.foundedYear} | {party.state || 'National'}
                    </p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div>{party.categories?.length || 0} categories</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No political parties found. Create your first party to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};