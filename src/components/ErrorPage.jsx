import { Link } from "react-router-dom"

export default function ErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="card max-w-md w-full p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Oops! You’re not authenticated
        </h1>

        <p className="text-gray-600 mb-6">
          You must be logged in to access this page.
        </p>

        <div className="space-y-3 p-4">
          <Link to="/login" className="btn btn-primary w-full mr-5">
            Go to Login
          </Link>

          <Link to="/register" className="btn btn-secondary w-full">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  )
}
