import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { logoutUser } from "../store/authSlice"
import { Upload, TrendingUp, TrendingDown, Users, MessageSquare, Clock, AlertTriangle, CheckCircle, FileText, Activity, BarChart3, Download, RefreshCw } from "lucide-react"
import FileUpload from "./FileUpload"
import { collection, query, getDocs, orderBy, limit, where, Timestamp } from "firebase/firestore"
import { db } from "../../firebase"

export default function EnhancedAdminDashboard() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)

  // State
  const [stats, setStats] = useState({
    totalQueries: 0,
    avgConfidence: 0,
    lowConfidenceCount: 0,
    activeUsers: 0,
    successRate: 0,
    avgResponseTime: 0,
    todayQueries: 0,
    weekQueries: 0,
    totalFiles: 0,
    errorRate: 0,
  })

  const [queryLogs, setQueryLogs] = useState([])
  const [recentUsers, setRecentUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [timeRange, setTimeRange] = useState("7d") // 7d, 30d, all

  // Fetch analytics data
  useEffect(() => {
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [timeRange])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)

      // Fetch all chat documents
      const chatsRef = collection(db, "chats")
      const chatsSnapshot = await getDocs(chatsRef)

      let allQueries = []
      let userSet = new Set()
      let totalConfidence = 0
      let lowConfidenceQueries = 0
      let successfulQueries = 0
      let totalQueries = 0
      let todayCount = 0
      let weekCount = 0

      const now = new Date()
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

      chatsSnapshot.forEach((doc) => {
        const data = doc.data()
        const chatHistory = data.chatHistory || []
        const userEmail = data.email || "unknown"

        userSet.add(userEmail)

        chatHistory.forEach((item) => {
          const queryDate = new Date(item.timestamp)
          const confidence = item.confidence || 0.5

          const queryItem = {
            id: `${doc.id}-${item.timestamp}`,
            query: item.query,
            answer: item.answer,
            user: userEmail,
            confidence,
            timestamp: queryDate,
            status: confidence >= 0.6 ? "success" : "low_confidence",
          }

          allQueries.push(queryItem)
          totalQueries++
          totalConfidence += confidence

          if (confidence < 0.6) {
            lowConfidenceQueries++
          } else {
            successfulQueries++
          }

          if (queryDate >= todayStart) {
            todayCount++
          }
          if (queryDate >= weekStart) {
            weekCount++
          }
        })
      })

      // Sort by timestamp (newest first)
      allQueries.sort((a, b) => b.timestamp - a.timestamp)

      // Calculate metrics
      const avgConfidence = totalQueries > 0 ? totalConfidence / totalQueries : 0
      const successRate = totalQueries > 0 ? (successfulQueries / totalQueries) * 100 : 0
      const errorRate = totalQueries > 0 ? ((totalQueries - successfulQueries) / totalQueries) * 100 : 0

      // Get recent users (last 10 unique users)
      const recentUserEmails = Array.from(userSet).slice(0, 10)

      setStats({
        totalQueries,
        avgConfidence,
        lowConfidenceCount: lowConfidenceQueries,
        activeUsers: userSet.size,
        successRate,
        avgResponseTime: 1.2, // Mock - would need actual response time tracking
        todayQueries: todayCount,
        weekQueries: weekCount,
        totalFiles: 0, // Would need to track from file uploads
        errorRate,
      })

      setQueryLogs(allQueries.slice(0, 50)) // Show last 50 queries
      setRecentUsers(recentUserEmails.map((email, idx) => ({ id: idx, email, lastActive: new Date() })))
    } catch (error) {
      console.error("Error fetching analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = queryLogs.filter((log) => {
    if (filter === "all") return true
    if (filter === "low_confidence") return log.confidence < 0.6
    if (filter === "success") return log.confidence >= 0.6
    return true
  })

  const handleLogOut = () => {
    dispatch(logoutUser())
    navigate("/login")
  }

  const handleSwitchToChat = () => {
    navigate("/chat")
  }

  const handleUploadSuccess = (fileData) => {
    setStats((prev) => ({
      ...prev,
      totalFiles: prev.totalFiles + 1,
    }))
    setShowUploadModal(false)
    // You could show a success notification here
  }

  const exportData = () => {
    const csvContent = [
      ["Query", "User", "Confidence", "Status", "Timestamp"].join(","),
      ...filteredLogs.map((log) =>
        [
          `"${log.query.replace(/"/g, '""')}"`,
          log.user,
          log.confidence.toFixed(2),
          log.status,
          log.timestamp.toISOString(),
        ].join(",")
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `pharma-assist-query-logs-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = "primary", subtitle }) => (
    <div className="card p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 bg-${color}-100 rounded-lg flex items-center justify-center`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm ${trend === "up" ? "text-green-600" : "text-red-600"}`}>
            {trend === "up" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span>{trendValue}</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <p className={`text-3xl font-bold text-gray-900`}>{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">Comprehensive system monitoring and analytics</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowUploadModal(true)}
                className="btn btn-secondary flex gap-2 items-center"
              >
                <Upload className="w-4 h-4" />
                Upload File
              </button>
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
        {/* Time Range Selector */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Analytics Overview</h2>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="all">All time</option>
            </select>
            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="btn btn-secondary flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats Grid - Row 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Total Queries"
            value={stats.totalQueries.toLocaleString()}
            icon={MessageSquare}
            trend="up"
            trendValue={`+${stats.todayQueries} today`}
            color="primary"
            subtitle={`${stats.weekQueries} this week`}
          />
          <StatCard
            title="Avg Confidence"
            value={`${(stats.avgConfidence * 100).toFixed(1)}%`}
            icon={CheckCircle}
            trend={stats.avgConfidence >= 0.8 ? "up" : "down"}
            trendValue={stats.avgConfidence >= 0.8 ? "Good" : "Needs attention"}
            color="green"
          />
          <StatCard
            title="Active Users"
            value={stats.activeUsers}
            icon={Users}
            trend="up"
            trendValue="Active"
            color="blue"
          />
          <StatCard
            title="Success Rate"
            value={`${stats.successRate.toFixed(1)}%`}
            icon={Activity}
            trend={stats.successRate >= 90 ? "up" : "down"}
            trendValue={`${stats.errorRate.toFixed(1)}% errors`}
            color="purple"
          />
        </div>

        {/* Stats Grid - Row 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Low Confidence"
            value={stats.lowConfidenceCount}
            icon={AlertTriangle}
            color="yellow"
            subtitle="Requires review"
          />
          <StatCard
            title="Today's Queries"
            value={stats.todayQueries}
            icon={Clock}
            color="indigo"
            subtitle="Last 24 hours"
          />
          <StatCard
            title="Avg Response Time"
            value={`${stats.avgResponseTime}s`}
            icon={Clock}
            color="pink"
            subtitle="System performance"
          />
          <StatCard
            title="Uploaded Files"
            value={stats.totalFiles}
            icon={FileText}
            color="teal"
            subtitle="Google Drive"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Query Logs - Takes 2 columns */}
          <div className="lg:col-span-2 card">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Query Logs</h2>
                <div className="flex items-center gap-2">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setFilter("all")}
                      className={`px-3 py-1 text-sm rounded-lg ${
                        filter === "all" ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilter("success")}
                      className={`px-3 py-1 text-sm rounded-lg ${
                        filter === "success" ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      Success
                    </button>
                    <button
                      onClick={() => setFilter("low_confidence")}
                      className={`px-3 py-1 text-sm rounded-lg ${
                        filter === "low_confidence" ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      Low Confidence
                    </button>
                  </div>
                  <button
                    onClick={exportData}
                    className="btn btn-secondary flex items-center gap-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto max-h-96">
              {loading ? (
                <div className="p-8 text-center text-gray-500">Loading...</div>
              ) : filteredLogs.length === 0 ? (
                <div className="p-8 text-center text-gray-500">No queries found</div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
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
                        <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">{log.query}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{log.user}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-1.5 w-20">
                              <div
                                className={`h-1.5 rounded-full ${
                                  log.confidence > 0.8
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
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              log.status === "success"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {log.status === "success" ? "Success" : "Needs Review"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {log.timestamp.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Recent Users - Takes 1 column */}
          <div className="card">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Recent Users</h2>
            </div>
            <div className="p-4">
              {recentUsers.length === 0 ? (
                <div className="text-center text-gray-500 py-8">No users found</div>
              ) : (
                <div className="space-y-3">
                  {recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-primary-600">
                            {user.email.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{user.email}</p>
                          <p className="text-xs text-gray-500">Active user</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Upload File to Google Drive</h2>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                {/* <X className="w-6 h-6" /> */}
              </button>
            </div>
            <FileUpload onUploadSuccess={handleUploadSuccess} />
            <div className="mt-4 text-xs text-gray-500">
              <p>Files will be uploaded to the "PharmaAssist" folder in your Google Drive.</p>
              <p className="mt-1">
                Note: You'll need to authenticate with Google on first use. Make sure to set up your Google API credentials in the .env file.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
