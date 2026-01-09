import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom"

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, isLoading, user } = useSelector(
    (state) => state.auth
  )

  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/4ad28443-0e80-48a5-9a3c-e944beb084d3', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: 'debug-session',
      runId: 'initial',
      hypothesisId: 'H1',
      location: 'ProtectedRoute.jsx:render',
      message: 'ProtectedRoute evaluation',
      data: {
        isAuthenticated,
        isLoading,
        userRole: user?.role ?? null,
        allowedRoles: allowedRoles ?? null,
      },
      timestamp: Date.now(),
    }),
  }).catch(() => { })
  // #endregion

  if (isLoading) return null

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorised" replace />
  }

  return children
}
