import { useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import ChatMessage from "./ChatMessage"
import QueryHistory from "./QueryHistory"

import {
  updateInput,
  toggleHistory,
  addUserMessage,
  addQueryHistory,
  fetchAssistantResponse,
} from "../store/chatSlice"

import { logoutUser } from "../store/authSlice"

export default function Chat({ onSwitchToAdmin }) {
  const dispatch = useDispatch()
  const messagesEndRef = useRef(null)

  /* -------------------- Redux State -------------------- */
  const {
    messages,
    input,
    isLoading,
    queryHistory,
    showHistory,
    response,
  } = useSelector((state) => state.chat)

  const { user } = useSelector((state) => state.auth)

  /* -------------------- Effects -------------------- */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  /* -------------------- Handlers -------------------- */
  const handleSend = () => {
    if (!input.trim() || isLoading) return

    const timestamp = new Date().toISOString()
    const messageId = Date.now()

    dispatch(
      addUserMessage({
        id: messageId,
        type: "user",
        content: input,
        timestamp,
      })
    )

    dispatch(
      addQueryHistory({
        id: messageId,
        query: input,
        timestamp,
        user: user?.email,
      })
    )

    dispatch(fetchAssistantResponse({ query: input, user }))

    dispatch(updateInput(""))
  }
  console.log("oooooooooooo", response)

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleHistoryToggle = () => {
    dispatch(toggleHistory(!showHistory))
  }

  const handleSignOut = () => {
    dispatch(logoutUser())
  }

  /* -------------------- Render -------------------- */
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${showHistory ? "w-80" : "w-16"
          } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}
      >
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={handleHistoryToggle}
            className="w-full btn btn-secondary flex items-center justify-center"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            {showHistory && <span className="ml-2">History</span>}
          </button>
        </div>

        {showHistory && (
          <QueryHistory
            queries={queryHistory}
            onSelectQuery={(query) => dispatch(updateInput(query))}
          />
        )}

        <div className="mt-auto p-4 border-t border-gray-200">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-700 font-medium text-sm">
                {user?.email?.[0]?.toUpperCase()}
              </span>
            </div>

            {showHistory && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.email}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {user?.role}
                </p>
              </div>
            )}
          </div>

          {showHistory && onSwitchToAdmin && user?.role === "admin" && (
            <button
              onClick={onSwitchToAdmin}
              className="btn btn-secondary w-full mb-2 text-sm"
            >
              Admin Dashboard
            </button>
          )}

          {showHistory && (
            <button
              onClick={handleSignOut}
              className="btn btn-secondary w-full text-sm"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <h1 className="text-xl font-bold text-gray-900">
            Pharmaceutical Support Assistant
          </h1>
          <p className="text-sm text-gray-600">
            Ask questions about medications, dosages, and pharmaceutical information
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {messages.length === 0 ? (
            <EmptyState dispatch={dispatch} />
          ) : (
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading && <LoadingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="bg-white border-t border-gray-200 px-6 py-4">
          <div className="max-w-3xl mx-auto flex space-x-3">
            <input
              type="text"
              className="input flex-1"
              placeholder="Ask about medications, dosages, side effects..."
              value={input}
              onChange={(e) => dispatch(updateInput(e.target.value))}
              onKeyDown={handleKeyPress}
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="btn btn-primary px-6"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- Helpers ---------- */

function EmptyState({ dispatch }) {
  return (
    <div className="h-full flex items-center justify-center text-center">
      <button
        className="card p-3 text-sm"
        onClick={() =>
          dispatch(updateInput("What is the dosage for paracetamol?"))
        }
      >
        What is the dosage for paracetamol?
      </button>
    </div>
  )
}

function LoadingIndicator() {
  return (
    <div className="flex items-center space-x-2 text-gray-600">
      <span className="text-sm">Searching knowledge base...</span>
    </div>
  )
}
