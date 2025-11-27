import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminState {
  // UI state
  sidebarOpen: boolean;
  currentView: string;
  
  // Actions
  toggleSidebar: () => void;
  setCurrentView: (view: string) => void;
  
  // Environment info
  environment: string;
  apiBaseUrl: string;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      // Initial state
      sidebarOpen: true,
      currentView: 'dashboard',
      environment: import.meta.env.VITE_APP_ENV || 'development',
      apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:1337',

      // Actions
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      setCurrentView: (view: string) => set({ currentView: view }),
    }),
    {
      name: 'admin-storage',
      // Only persist UI state, not environment info
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        currentView: state.currentView,
      }),
    }
  )
);