import { Link } from "react-router-dom"

export default function Unauthorised() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-80 px-4">
            <div className="card max-w-md w-full p-8 text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Oops! You are not authorised to check this page! 
                </h1>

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
