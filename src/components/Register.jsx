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
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {registerError}
            </div>
          )}

          <button
            type="submit"
            disabled={registerLoading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60"
          >
            {registerLoading ? "Registering..." : "Register"}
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
