import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom"

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, isLoading, user } = useSelector(
    (state) => state.auth
  )

  if (isLoading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />

  // if (allowedRoles && !allowedRoles.includes(user?.role)) {
  //   return <Navigate to="/chat" replace />
  // }
  // if (allowedRoles &&!allowedRoles.includes(user?.role)) return <Navigate to="/unauthorised" />;

  return children
}
