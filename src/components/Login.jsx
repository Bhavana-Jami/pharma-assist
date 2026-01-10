import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { loginUser, updateField } from "../store/authSlice"
import { useEffect } from "react"

export default function Login({ onLogin }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { email, password, loginLoading: loading, loginError: error, role, user } = useSelector(
    (state) => state.auth
  )
  useEffect(() => {
    if (user !== null && user?.role) {
      if (user.role === "admin") navigate("/admin")
      else if (user.role === "warehouse") navigate("/warehouse")
      else navigate("/chat")
    }
  }, [user])

  const handleChange = (e) => {
    dispatch(
      updateField({
        field: e.target.name,
        value: e.target.value,
      })
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    dispatch(loginUser({ email, password, role }))
      .unwrap()
      .then(() => {
      })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 px-4">
      <div className="card w-full max-w-md p-8 shadow-xl rounded-xl">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-primary-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Pharma Assist</h1>
          <p className="text-gray-600 mt-1">Sign in to access the system</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              name="email"
              type="email"
              className="input"
              placeholder="Email"
              value={email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              name="password"
              type="password"
              className="input"

              placeholder="Password"
              value={password}
              onChange={handleChange}
              required
            />
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          )}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select className="input" value={role} onChange={handleChange}>
              <option value="pharmacist">Pharmacist</option>
              <option value="warehouse">Warehouse Staff</option>
              <option value="admin">Administrator</option>
            </select>
          </div> */}

          {/* {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
          )} */}

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Logging in...
              </span>
            ) : (
              "Log In"
            )}
          </button>
          <button className="btn btn-primary w-full" disabled={loading} onClick={() => navigate("/register")} >
            Register
          </button>
        </form>

        <p className="mt-6 text-left text-sm text-gray-600">For support access control and role management</p>
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-2">Demo Credentials:</p>
          <div className="text-xs space-y-1 text-gray-500">
            <div>Admin: admin@gmail.com / admin1234</div>
            <div>Pharmacist: pharmacist@gmail.com / pharmacist1234</div>
            <div>Warehouse: warehouse@gmail.com / warehouse1234</div>
          </div>
        </div>
      </div>

    </div>
  )
}
