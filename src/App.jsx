import { Routes, Route, Navigate } from "react-router-dom"
import Login from "./components/Login"
import Register from "./components/Register"
import Chat from "./components/Chat"
import ProtectedRoute from "./components/ProtectedRoute"
import PublicRoute from "./components/PublicRoute"
import PageNotFound from "./components/PageNotFound"
import EnhancedAdminDashboard from "./components/EnhancedAdminDashboard"
import ErrorPage from "./components/ErrorPage"
import Unauthorised from "./components/Unauthorised"
import Inventory from "./components/Inventory"
import Warehouse from "./components/Warehouse"

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route path="/error" element={<ErrorPage />} />
      <Route path="/unauthorised" element={<Unauthorised />} />

      {/* User protected route */}
      <Route
        path="/chat"
        element={
          <ProtectedRoute allowedRoles={["pharmacist", "warehouse", "admin"]}>
            <Chat userRole="pharmacist" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/warehouse"
        element={
          <ProtectedRoute allowedRoles={["warehouse", "admin"]}>
            <Warehouse />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <EnhancedAdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/inventory"
        element={
          <ProtectedRoute allowedRoles={["pharmacist", "warehouse", "admin"]}>
            <Inventory />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  )
}

export default App
