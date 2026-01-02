import { Routes, Route, Navigate } from "react-router-dom"
import Login from "./components/Login"
import Register from "./components/Register"
import Chat from "./components/Chat"
import ProtectedRoute from "./components/ProtectedRoute"
import PageNotFound from "./components/PageNotFound"
import AdminDashboard from "./components/AdminDashboard"
import ErrorPage from "./components/ErrorPage"
import Unauthorised from "./components/Unauthorised"

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Login />} />
      <Route path="/error" element={<ErrorPage />} />
      <Route path="/unauthorised" element={<Unauthorised/>} />

      {/* User protected route */}
      <Route
        path="/chat"
        element={
          <ProtectedRoute allowedRoles={["pharmacist", "warehouse"]}>
            <Chat />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />


      {/* Fallback */}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  )
}

export default App
