import { create } from "zustand"
import { persist } from "zustand/middleware"
import { ParentAuthBroadcaster, SharedAuthState } from "../utils/authSharing"

interface User {
  id: string
  email: string
  name: string
  role: "user" | "admin"
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  auth_token: string | null
  permissions: string[]
  login: (email: string, password: string) => Promise<void>
  register?: (payload: { name: string; email?: string; mobile?: string; password: string; role?: string }) => Promise<void>
  hasPermission: (name: string) => boolean
  logout: () => void
  setUser: (user: User) => void
}

// Helper to broadcast auth state to iframe children
function broadcastAuthToIframes(authState: any) {
  try {
    const sharedState: SharedAuthState = {
      isAuthenticated: authState.isAuthenticated,
      user: authState.user,
      permissions: authState.permissions,
      token: authState.token
    }
    ParentAuthBroadcaster.broadcastAuthState(sharedState)
  } catch (err) {
    console.warn('Failed to broadcast auth to iframes:', err)
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      permissions: [],
      auth_token: null,
      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const { login } = await import('../services/api/authClient')
          const person = await login(email, password)
          // Backend returns person with token
          if (person?.token) {
            localStorage.setItem('auth_token', person.token)
          }

          const user: User = {
            id: person?.id || '0',
            email: person?.e || email,
            name: person?.n || (email.split('@')[0]),
            role: person?.r?.name === 'ADMIN' ? 'admin' : 'user'
          }

          // Extract permission names if present
          const permNames: string[] = (person?.permissions || []).map((p: any) => p?.name).filter(Boolean)

          set({ user, isAuthenticated: true, isLoading: false, permissions: permNames, auth_token: person?.token || null })
          
          // Broadcast auth state to child iframes
          broadcastAuthToIframes({ user, isAuthenticated: true, permissions: permNames, token: person?.token || null })
          
          // Broadcast auth state to child iframes
          broadcastAuthToIframes({ user, isAuthenticated: true, permissions: permNames, token: person?.token || null })
        } catch (err) {
          console.error('Login failed', err)
          throw err
        }finally{
          set({ isLoading: false })
        }
      },
      register: async (payload: { name: string; email?: string; mobile?: string; password: string; role?: string }) => {
        set({ isLoading: true })
        try {
          const { signup } = await import('../services/api/authClient')
          const person = await signup({
            name: payload.name,
            email: payload.email,
            mobile: payload.mobile,
            password: payload.password,
            role: payload.role
          })
          if (person?.token) localStorage.setItem('auth_token', person.token)
          const user: User = {
            id: person?.id || '0',
            email: person?.e || (payload.email || ''),
            name: person?.n || payload.name,
            role: person?.r?.name === 'ADMIN' ? 'admin' : 'user'
          }
          const permNames: string[] = (person?.permissions || []).map((p: any) => p?.name).filter(Boolean)
          set({ user, isAuthenticated: true, isLoading: false, permissions: permNames })
          
          // Broadcast auth state to child iframes
          broadcastAuthToIframes({ user, isAuthenticated: true, permissions: permNames, token: person?.token || null })
        } catch (err) {
          console.error('Register failed', err)
          throw err
        }finally{
          set({ isLoading: false })
        }
      },
      hasPermission: (name: string) => {
        const state = (set as any).getState ? (set as any).getState() : undefined
        const perms: string[] = (state && state.permissions) || []
        return perms.includes(name)
      },
      logout: () => {
        localStorage.removeItem("auth_token")
        set({ user: null, isAuthenticated: false, permissions: [], auth_token: null })
        
        // Broadcast logout to child iframes
        broadcastAuthToIframes({ user: null, isAuthenticated: false, permissions: [], token: null })
      },
      setUser: (user: User) => set({ user, isAuthenticated: true }),
    }),
    {
      name: "auth-storage",
    }
  )
)
