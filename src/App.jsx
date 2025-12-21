import { useState } from "react"
import Login from "./components/Login"
import Chat from "./components/Chat"
import AdminDashboard from "./components/AdminDashboard"

function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [currentView, setCurrentView] = useState("login")

  const handleLogin = (user) => {
    setCurrentUser(user)
    setCurrentView(user.role === "admin" ? "admin" : "chat")
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setCurrentView("login")
  }

  const switchToChat = () => setCurrentView("chat")
  const switchToAdmin = () => setCurrentView("admin")

  return (
    <div className="min-h-screen">
      {currentView === "login" && <Login onLogin={handleLogin} />}
      {currentView === "chat" && (
        <Chat
          user={currentUser}
          onLogout={handleLogout}
          onSwitchToAdmin={currentUser?.role === "admin" ? switchToAdmin : null}
        />
      )}
      {currentView === "admin" && (
        <AdminDashboard user={currentUser} onLogout={handleLogout} onSwitchToChat={switchToChat} />
      )}
    </div>
  )
}

export default App
