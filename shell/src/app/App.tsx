import React, { Suspense } from "react"
import { Routes, Route, Navigate, useNavigate } from "react-router-dom"
import { useAuthStore } from "../store/authStore"

const UserApp = React.lazy(() => import("../microfrontends/user-ui"))
const AdminApp = React.lazy(() => import("../microfrontends/admin-ui"))

const LoginPage = () => {
  const navigate = useNavigate()
  
  const handleLogin = async (email: string) => {
    await useAuthStore.getState().login(email, "password")
    // Navigate after login
    setTimeout(() => {
      navigate(email.includes("admin") ? "/admin" : "/user")
    }, 100)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Political Accountability Platform</h2>
        <div className="space-y-4">
          <button 
            onClick={() => handleLogin("user@example.com")}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Login as Citizen
          </button>
          <button 
            onClick={() => handleLogin("admin@example.com")}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Login as Administrator
          </button>
        </div>
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Shell: localhost:5000 | User UI: localhost:5001 | Admin UI: localhost:5002</p>
        </div>
      </div>
    </div>
  )
}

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

  return (
    <div className="min-h-screen bg-gray-100">
      {isAuthenticated && <Navigation />}
      
      <main>
        <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
          <Routes>
            {!isAuthenticated ? (
              <Route path="*" element={<LoginPage />} />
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
