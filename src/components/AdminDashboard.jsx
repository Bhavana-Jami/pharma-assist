import { useState } from "react"
import { useDispatch } from "react-redux"
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../store/authSlice";
import { Upload } from "lucide-react";

export default function AdminDashboard({ user }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalQueries: 245,
    avgConfidence: 0.87,
    lowConfidenceCount: 12,
    activeUsers: 8,
    successRate: 94.8,
  })

  const [queryLogs, setQueryLogs] = useState([
    {
      id: 1,
      query: "What is the dosage for paracetamol?",
      user: "john.doe",
      confidence: 0.95,
      timestamp: new Date(Date.now() - 3600000),
      status: "success",
    },
    {
      id: 2,
      query: "Side effects of ibuprofen",
      user: "jane.smith",
      confidence: 0.88,
      timestamp: new Date(Date.now() - 7200000),
      status: "success",
    },
    {
      id: 3,
      query: "Drug interactions with warfarin",
      user: "mike.jones",
      confidence: 0.42,
      timestamp: new Date(Date.now() - 10800000),
      status: "low_confidence",
    },
    {
      id: 4,
      query: "Storage conditions for insulin",
      user: "sarah.wilson",
      confidence: 0.91,
      timestamp: new Date(Date.now() - 14400000),
      status: "success",
    },
    {
      id: 5,
      query: "Contraindications for aspirin",
      user: "john.doe",
      confidence: 0.78,
      timestamp: new Date(Date.now() - 18000000),
      status: "success",
    },
  ])

  const [filter, setFilter] = useState("all")
  const handleLogOut = () => {
    dispatch(logoutUser())
    navigate("/login")
  }
  const handleSwitchToChat = () => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/4ad28443-0e80-48a5-9a3c-e944beb084d3', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: 'debug-session',
        runId: 'initial',
        hypothesisId: 'H1',
        location: 'AdminDashboard.jsx:handleSwitchToChat',
        message: 'Admin chat button clicked',
        data: {
          // do not log any sensitive data here
          userRole: user?.role ?? null,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => { })
    // #endregion
    navigate("/chat")
  }
  const filteredLogs = queryLogs.filter((log) => {
    if (filter === "all") return true
    if (filter === "low_confidence") return log.confidence < 0.6
    if (filter === "success") return log.confidence >= 0.6
    return true
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">System monitoring and evaluation</p>
            </div>
            <div className="flex items-center space-x-3">
                <button onClick={() => alert("This feature is under development, will be availble soon!")} className="btn btn-secondary flex gap-2"> Upload File <Upload></Upload></button> 
              <button onClick={handleSwitchToChat} className="btn btn-secondary">
                Chat Interface
              </button>
              <button onClick={handleLogOut} className="btn btn-secondary">
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Queries</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalQueries}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Confidence</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{(stats.avgConfidence * 100).toFixed(1)}%</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Low Confidence</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.lowConfidenceCount}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.activeUsers}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.successRate}%</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Query Logs */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Query Logs</h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setFilter("all")}
                  className={`px-3 py-1 text-sm rounded-lg ${filter === "all" ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-700"}`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter("success")}
                  className={`px-3 py-1 text-sm rounded-lg ${filter === "success" ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-700"}`}
                >
                  Success
                </button>
                <button
                  onClick={() => setFilter("low_confidence")}
                  className={`px-3 py-1 text-sm rounded-lg ${filter === "low_confidence" ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-700"}`}
                >
                  Low Confidence
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Query</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Confidence</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{log.query}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{log.user}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5 w-20">
                          <div
                            className={`h-1.5 rounded-full ${log.confidence > 0.8
                              ? "bg-green-500"
                              : log.confidence > 0.6
                                ? "bg-yellow-500"
                                : "bg-red-500"
                              }`}
                            style={{ width: `${log.confidence * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-600">{Math.round(log.confidence * 100)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${log.status === "success" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                          }`}
                      >
                        {log.status === "success" ? "Success" : "Needs Review"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{log.timestamp.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
