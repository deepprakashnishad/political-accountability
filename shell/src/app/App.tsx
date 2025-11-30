import React, { Suspense, useEffect } from "react"
import { Routes, Route, Navigate, useNavigate } from "react-router-dom"
import { useAuthStore } from "../store/authStore"
import Login from "../pages/Login"
import Signup from "../pages/Signup"
import { ParentAuthBroadcaster } from "../utils/authSharing"

const UserApp = React.lazy(() => import("../microfrontends/user-ui"))
const AdminApp = React.lazy(() => import("../microfrontends/admin-ui"))

const Navigation = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900">
              🏛️ Political Accountability
            </h1>
            <div className="ml-6 flex space-x-4">
              <button 
                onClick={() => navigate("/user")}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Citizen Portal
              </button>
              {user?.role === "admin" && (
                <button 
                  onClick={() => navigate("/admin")}
                  className="text-gray-700 hover:text-green-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Admin Portal
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">Welcome, {user?.name}</span>
            <span className={`px-3 py-1 text-sm rounded-full ${
              user?.role === "admin" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"
            }`}>
              {user?.role}
            </span>
            <button 
              onClick={handleLogout}
              className="text-sm text-gray-600 hover:text-gray-900 bg-gray-100 px-3 py-1 rounded"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

const App: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore()

  // Set up request handler for iframe children to request auth state
  useEffect(() => {
    ParentAuthBroadcaster.setupRequestHandler(() => {
      const state = useAuthStore.getState()
      return {
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        permissions: state.permissions,
        token: state.auth_token,
      }
    })
  }, [])

  return (
    <div className="min-h-screen bg-gray-100">
      {isAuthenticated && <Navigation />}
      
      <main>
        <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
          <Routes>
            {!isAuthenticated ? (
              <>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </>
            ) : (
              <>
                <Route path="/user/*" element={<UserApp />} />
                <Route path="/admin/*" element={<AdminApp />} />
                <Route 
                  path="/" 
                  element={<Navigate to={user?.role === "admin" ? "/admin" : "/user"} replace />} 
                />
                <Route path="*" element={<Navigate to={user?.role === "admin" ? "/admin" : "/user"} replace />} />
              </>
            )}
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

export default App
