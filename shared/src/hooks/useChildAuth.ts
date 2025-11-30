/**
 * React hook for child MFEs to access parent's auth state
 * 
 * Usage in user-ui or admin-ui components:
 *   import { useChildAuth } from '../../shared/src/hooks/useChildAuth'
 *   const { user, isAuthenticated, token, hasPermission } = useChildAuth()
 */

import { useState, useEffect } from 'react';
import { ChildAuthClient, SharedAuthState } from '../utils/authSharing';

export const useChildAuth = () => {
  const [authState, setAuthState] = useState<SharedAuthState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Try to get initial state from sessionStorage first
        const cached = sessionStorage.getItem('childAuthState');
        if (cached) {
          setAuthState(JSON.parse(cached));
        }

        // Then request fresh state from parent
        const state = await ChildAuthClient.requestAuthState();
        if (state) {
          setAuthState(state);
          sessionStorage.setItem('childAuthState', JSON.stringify(state));
        }
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to get auth state');
        setLoading(false);
      }
    };

    initAuth();

    // Listen for subsequent auth state changes
    const unsubscribe = ChildAuthClient.onAuthStateChanged((newState) => {
      setAuthState(newState);
      sessionStorage.setItem('childAuthState', JSON.stringify(newState));
    });

    return unsubscribe;
  }, []);

  return {
    user: authState?.user || null,
    isAuthenticated: authState?.isAuthenticated || false,
    token: authState?.token || null,
    permissions: authState?.permissions || [],
    loading,
    error,
    hasPermission: (name: string) => authState?.permissions.includes(name) || false,
  };
};
