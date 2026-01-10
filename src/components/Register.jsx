import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import {
  updateField,
  resetForm,
  registerUser,
} from "../store/authSlice"

export default function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const {
    registerEmail,
    registerPassword,
    confirmPassword,
    registerRole,
    registerLoading,
    registerError,
    user,
  } = useSelector((state) => state.auth)

  useEffect(() => {
    if (user) {
      alert("Registered successfully, please login!")
      navigate("/login")
    }
  }, [user, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    dispatch(updateField({ field: name, value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!registerEmail || !registerPassword || !confirmPassword) return
    if (registerPassword !== confirmPassword) return

    dispatch(
      registerUser({
        email: registerEmail,
        password: registerPassword,
        role: registerRole,
      })
    )
      .unwrap()
      .then(() => dispatch(resetForm(),
        navigate("/login")))
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-xl p-8">
        <div className="mb-8 text-center">
          <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Pharmaceutical Support
          </h1>
          <p className="text-gray-600 mt-1">
            Create an account to access the system
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Email"
            type="email"
            name="registerEmail"
            value={registerEmail}
            onChange={handleChange}
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            type="password"
            name="registerPassword"
            value={registerPassword}
            onChange={handleChange}
            placeholder="••••••••"
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={handleChange}
            placeholder="••••••••"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              name="registerRole"
              value={registerRole}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pharmacist">Pharmacist</option>
              <option value="warehouse">Warehouse Staff</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          {registerError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-700 text-sm">{registerError}</p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={registerLoading}
            className="btn btn-primary w-full"
          >
            {registerLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Registering...
              </span>
            ) : (
              "Register"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          For support access control and role management
        </p>
      </div>
    </div>
  )
}

/* Presentational input */
function Input({ label, ...props }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        {...props}
        required
        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}
