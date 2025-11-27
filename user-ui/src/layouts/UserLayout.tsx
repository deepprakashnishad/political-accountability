import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface UserLayoutProps {
  children: React.ReactNode;
}

export const UserLayout: React.FC<UserLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/categories', label: 'Categories', icon: '📂' },
    { path: '/my-agendas', label: 'My Agendas', icon: '📋' },
    { path: '/submit-agenda', label: 'Submit Agenda', icon: '➕' },
    { path: '/parties', label: 'Parties', icon: '🏛️' },
    { path: '/manifestos', label: 'Manifestos', icon: '📖' },
    { path: '/compare', label: 'Compare Needs', icon: '📊' },
    { path: '/profile', label: 'Profile', icon: '👤' },
  ];

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  // Close sidebar when navigating on mobile
  const handleNavigation = (path: string) => {
    navigate(path);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed md:relative z-30
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:translate-x-0
        w-64 md:w-64
        bg-white shadow-lg md:shadow-none
        transition-transform duration-300 ease-in-out
        flex flex-col h-full
      `}>
        {/* Logo */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">🏛️</div>
              <div>
                <h1 className="font-bold text-gray-900">Citizen Portal</h1>
                <p className="text-xs text-gray-600">Political Accountability</p>
              </div>
            </div>
            {/* Close button for mobile */}
            <button 
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <span className="text-xl">✕</span>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map(item => (
            <button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="text-xl flex-shrink-0">{item.icon}</span>
              <span className="font-medium text-left">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User Info */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0">
              U
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">John Citizen</p>
              <p className="text-xs text-gray-600">Active Citizen</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-4">
              {/* Mobile menu button */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors md:hidden"
              >
                <span className="text-xl">☰</span>
              </button>
              
              {/* Page title - hidden on very small screens */}
              <h1 className="text-xl font-semibold text-gray-900 truncate">
                {menuItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
              </h1>
            </div>

            <div className="flex items-center space-x-2">
              {/* Notifications - hidden on mobile */}
              <button className="hidden sm:flex p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="text-xl">🔔</span>
              </button>
              
              {/* Settings */}
              <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="text-xl">⚙️</span>
              </button>
              
              {/* User avatar for mobile */}
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm md:hidden">
                U
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};