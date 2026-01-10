import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom"

export default function PublicRoute({ children }) {
  const { isAuthenticated, user, isLoading } = useSelector(
    (state) => state.auth
  )

  // Temporary debug: inspect auth state when hitting public routes
  console.log("[PublicRoute] state", {
    isAuthenticated,
    hasUser: !!user,
    role: user?.role,
    isLoading,
  })

  if (isLoading) return null

  if (isAuthenticated && user?.role) {
    if (user.role === "admin") return <Navigate to="/admin" replace />
    if (user.role === "warehouse") return <Navigate to="/warehouse" replace />
    return <Navigate to="/chat" replace />
  }

  return children
}

