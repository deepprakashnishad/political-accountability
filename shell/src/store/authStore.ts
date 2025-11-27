import { create } from "zustand"
import { persist } from "zustand/middleware"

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
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: async (email: string, password: string) => {
        set({ isLoading: true })
        // Simulate API call
        console.log(password);
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const user: User = {
          id: "1",
          email,
          name: email.split("@")[0],
          role: email.includes("admin") ? "admin" : "user",
        }
        
        localStorage.setItem("auth_token", "mock-token")
        set({ user, isAuthenticated: true, isLoading: false })
      },
      logout: () => {
        localStorage.removeItem("auth_token")
        set({ user: null, isAuthenticated: false })
      },
      setUser: (user: User) => set({ user, isAuthenticated: true }),
    }),
    {
      name: "auth-storage",
    }
  )
)
