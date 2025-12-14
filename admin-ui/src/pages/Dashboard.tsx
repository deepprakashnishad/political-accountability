// components/Dashboard.tsx
import React, { useState, useEffect } from 'react';

import { config } from '../services/config';
import {
  BarChart3, Users, FileText, Activity,
  Shield, Globe, Filter, Search, Download, MoreVertical,
  Eye, Edit, Trash2, Plus, Bell, Settings, User, LogOut,
  RefreshCw, AlertCircle, CheckCircle, XCircle
} from 'lucide-react';
import { toast } from 'react-toastify';
import { PartyDetailsModal } from '../components/PartyDetailsModal';
import { partyService } from '../services/api/partyService';
import { PartyFormModal } from '../components/PartyFormModal';
import { useDashboardStats, useDeleteParty, useParties, usePartyHealthCheck } from '../services/hooks/useAdminParties';

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedParty, setSelectedParty] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [systemHealth, setSystemHealth] = useState<'healthy' | 'degraded' | 'unhealthy'>('healthy');

  // Custom hooks for data fetching
  const {
    data: partiesData,
    isLoading,
    error,
    refetch: refetchParties
  } = useParties();

  const { data: dashboardStats, refetch: refetchStats } = useDashboardStats();
  const { data: healthData, refetch: refetchHealth } = usePartyHealthCheck();
  const deletePartyMutation = useDeleteParty();
console.log('Dashboard Stats:', dashboardStats);
  const parties = partiesData || [];
  const pagination: any = undefined;

  // Handle health check
  const handleHealthCheck = async () => {
    try {
      const health = await partyService.healthCheck();
      toast.success(`System Status: ${health.status.toUpperCase()}`, {
        position: 'top-right',
        autoClose: 3000,
      });
      refetchHealth();
    } catch (err) {
      toast.error('Health check failed. Please check backend connection.', {
        position: 'top-right',
        autoClose: 5000,
      });
    }
  };

  // Handle party deletion
  const handleDeleteParty = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deletePartyMutation.mutateAsync(id);
        toast.success(`Party "${name}" deleted successfully`, {
          position: 'top-right',
          autoClose: 3000,
        });
      } catch (error) {
        toast.error('Failed to delete party. Please try again.', {
          position: 'top-right',
          autoClose: 5000,
        });
      }
    }
  };

  // Handle party creation
  const handlePartyCreated = () => {
    setShowCreateModal(false);
    refetchParties();
    refetchStats();
    toast.success('Party created successfully!', {
      position: 'top-right',
      autoClose: 3000,
    });
  };

  // Monitor system health
  useEffect(() => {
    if (healthData) {
      setSystemHealth(healthData.status as any);
    }
  }, [healthData]);

  // Show error toast on API errors
  useEffect(() => {
    if (error) {
      toast.error('Failed to load parties. Please check your connection.', {
        position: 'top-right',
        autoClose: 5000,
      });
    }
  }, [error]);

  // Loading state
  if (isLoading && !partiesData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !partiesData) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-2xl mx-auto mt-10">
        <div className="flex items-center mb-4">
          <AlertCircle className="text-red-600 mr-2" />
          <h3 className="text-red-800 font-medium">Connection Error</h3>
        </div>
        <p className="text-red-600 mb-4">
          Failed to connect to backend at: <code className="bg-red-100 px-2 py-1 rounded">{config.api.baseUrl}</code>
        </p>
        <div className="space-y-3 mb-6">
          <p><strong>Error details:</strong> {error.message}</p>
          <p><strong>Environment:</strong> {config.app.env}</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => refetchParties()}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry Connection
          </button>
          <button
            onClick={handleHealthCheck}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition-colors"
          >
            Test Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <div className="ml-3">
                  <h1 className="text-xl font-bold text-gray-900">🏛️ Political Accountability</h1>
                  <p className="text-sm text-gray-500">Citizen Portal</p>
                </div>
              </div>

              {/* Environment Banner */}
              {config.app.env !== 'production' && (
                <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${config.app.env === 'development'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-blue-100 text-blue-800'
                  }`}>
                  <div className={`h-2 w-2 rounded-full mr-2 ${systemHealth === 'healthy' ? 'bg-green-500' :
                    systemHealth === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                  {config.app.env.toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleHealthCheck}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100"
                title="Check system health"
              >
                {systemHealth === 'healthy' ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : systemHealth === 'degraded' ? (
                  <AlertCircle className="h-5 w-5 text-yellow-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
              </button>

              <button className="p-2 text-gray-500 hover:text-gray-700 relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
              </button>

              {/* User Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg"
                >
                  <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="text-left hidden md:block">
                    <p className="text-sm font-medium">Welcome, Admin</p>
                    <p className="text-xs text-gray-500">System Administrator</p>
                  </div>
                  <MoreVertical className="h-5 w-5 text-gray-400" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-1 z-10">
                    <div className="px-4 py-3 border-b">
                      <p className="text-sm font-medium">Admin User</p>
                      <p className="text-xs text-gray-500">admin@politicalportal.org</p>
                    </div>
                    <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center">
                      <Eye className="h-4 w-4 mr-2" />
                      View Profile
                    </button>
                    <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </button>
                    <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center text-red-600">
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="p-6">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-2">
                Manage political parties, campaigns, and manifestos
              </p>
            </div>

            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <div className="text-right text-sm text-gray-500">
                <div>Connected to: {pagination?.total || 0} parties</div>
                <div>Environment: {config.app.env}</div>
              </div>
              <button
                onClick={() => {
                  refetchParties();
                  refetchStats();
                  toast.info('Refreshing data...', { position: 'top-right', autoClose: 2000 });
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Data
              </button>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="flex space-x-1 border-b">
            {['overview', 'parties', 'campaigns', 'manifestos', 'analytics', 'reports'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${activeTab === tab
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search parties by name, state, or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 border rounded-lg hover:bg-gray-50 flex items-center">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </button>
              <button className="px-4 py-2 border rounded-lg hover:bg-gray-50 flex items-center">
                <Download className="h-4 w-4 mr-2" />
                Export
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New Party
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-3">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <span className="text-2xl">🏛️</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">{dashboardStats?.totalParties || 0}</h3>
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
                <h3 className="text-lg font-semibold text-gray-900">{dashboardStats?.activeParties || 0}</h3>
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
                <h3 className="text-lg font-semibold text-gray-900">{dashboardStats?.totalManifestos || 0}</h3>
                <p className="text-gray-600">Manifestos</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Parties Card */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-md border">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Political Parties</h2>
                {pagination && (
                  <div className="text-sm text-gray-500">
                    Page {pagination.page} of {pagination.pages}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-20 bg-gray-200 rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : parties.length > 0 ? (
                <>
                  <div className="space-y-4">
                    {parties.map((party: any) => (
                      <div
                        key={party.id}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="h-12 w-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                            <Globe className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 cursor-pointer"
                              onClick={() => {
                                setSelectedParty(party);
                                setShowDetailsModal(true);
                              }}>
                              {party.name}
                            </h3>
                            <div className="flex items-center space-x-3 mt-1">
                              <span className="text-sm text-gray-600">
                                Founded: {party.foundedYear} | {party.state || 'National'}
                              </span>
                              <span className={`px-2 py-1 text-xs rounded-full ${party.isActive !== false
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                                }`}>
                                {party.isActive !== false ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                              {party.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <div className="text-right">
                            <div className="text-sm font-medium">
                              {party.categories?.length || 0} categories
                            </div>
                            <div className="text-xs text-gray-500">
                              Updated: {new Date(party.updatedAt).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => {
                                setSelectedParty(party);
                                setShowDetailsModal(true);
                              }}
                              className="p-2 hover:bg-gray-100 rounded-lg"
                              title="View Details"
                            >
                              <Eye className="h-4 w-4 text-gray-500" />
                            </button>
                            <button
                              className="p-2 hover:bg-gray-100 rounded-lg"
                              title="Edit Party"
                            >
                              <Edit className="h-4 w-4 text-blue-500" />
                            </button>
                            <button
                              onClick={() => handleDeleteParty(party.id, party.name)}
                              className="p-2 hover:bg-gray-100 rounded-lg"
                              title="Delete Party"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination && pagination.pages > 1 && (
                    <div className="flex items-center justify-between mt-6 pt-6 border-t">
                      <div className="text-sm text-gray-500">
                        Showing {((pagination.page - 1) * 10) + 1} to {Math.min(pagination.page * 10, pagination.total)} of {pagination.total} parties
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                          Previous
                        </button>
                        <button
                          onClick={() => setCurrentPage(p => Math.min(pagination.pages, p + 1))}
                          disabled={currentPage === pagination.pages}
                          className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Users className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No parties found</h3>
                  <p className="text-gray-500 mb-4">Get started by creating your first political party</p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 inline mr-2" />
                    Create First Party
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions Card */}
            <div className="bg-white rounded-xl shadow-md border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="w-full text-left p-3 border rounded-lg hover:bg-gray-50 flex items-center justify-between group"
                >
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg mr-3">
                      <Plus className="h-4 w-4 text-blue-600" />
                    </div>
                    <span>Add New Party</span>
                  </div>
                  <span className="text-xs text-gray-400 group-hover:text-gray-600">→</span>
                </button>
                <button className="w-full text-left p-3 border rounded-lg hover:bg-gray-50 flex items-center justify-between group">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-100 rounded-lg mr-3">
                      <FileText className="h-4 w-4 text-green-600" />
                    </div>
                    <span>Create Manifesto</span>
                  </div>
                  <span className="text-xs text-gray-400 group-hover:text-gray-600">→</span>
                </button>
                <button className="w-full text-left p-3 border rounded-lg hover:bg-gray-50 flex items-center justify-between group">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-100 rounded-lg mr-3">
                      <BarChart3 className="h-4 w-4 text-purple-600" />
                    </div>
                    <span>Generate Report</span>
                  </div>
                  <span className="text-xs text-gray-400 group-hover:text-gray-600">→</span>
                </button>
              </div>
            </div>

            {/* System Status Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-md border border-blue-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">API Connection</span>
                  <span className="flex items-center">
                    <div className={`h-2 w-2 rounded-full mr-2 ${systemHealth === 'healthy' ? 'bg-green-500' :
                      systemHealth === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'
                      }`} />
                    <span className={`text-sm font-medium ${systemHealth === 'healthy' ? 'text-green-600' :
                      systemHealth === 'degraded' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                      {systemHealth?.charAt(0).toUpperCase() + systemHealth?.slice(1)}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Environment</span>
                  <span className="text-sm font-medium">{config.app.env}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">API Version</span>
                  <span className="text-sm font-medium">v1.0.0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Last Updated</span>
                  <span className="text-sm font-medium">Just now</span>
                </div>
              </div>

              <button
                onClick={handleHealthCheck}
                className="w-full mt-6 px-4 py-2 bg-white border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center"
              >
                <Activity className="h-4 w-4 mr-2" />
                Run Health Check
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Info Bar */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between text-sm text-gray-500">
            <div>
              © {new Date().getFullYear()} Political Accountability Portal. All rights reserved.
            </div>
            <div className="flex items-center space-x-6 mt-2 md:mt-0">
              <span>Version 1.0.0</span>
              <span>•</span>
              <span>Server: {config.api.baseUrl}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCreateModal && (
        <PartyFormModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={handlePartyCreated}
        />
      )}

      {showDetailsModal && selectedParty && (
        <PartyDetailsModal
          party={selectedParty}
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedParty(null);
          }}
        />
      )}
    </div>
  );
};