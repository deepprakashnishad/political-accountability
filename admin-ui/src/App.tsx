import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dashboard } from './pages/Dashboard';
import { validateConfig } from './services/config';
import { ChildAuthClient, SharedAuthState } from '../../shared/src/utils/authSharing';

// Validate configuration on app start
validateConfig();

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const AdminApp: React.FC = () => {
  const [authState, setAuthState] = useState<SharedAuthState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Request initial auth state from parent
    ChildAuthClient.requestAuthState().then((state) => {
      setAuthState(state);
      setLoading(false);
    });

    // Listen for auth state changes from parent
    const unsubscribe = ChildAuthClient.onAuthStateChanged((newState) => {
      setAuthState(newState);
    });

    return unsubscribe;
  }, []);

  // Show loading while fetching initial auth state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Store auth state in sessionStorage for access by child components
  if (authState) {
    sessionStorage.setItem('childAuthState', JSON.stringify(authState));
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        <Dashboard />
      </div>
    </QueryClientProvider>
  );
};

export default AdminApp;