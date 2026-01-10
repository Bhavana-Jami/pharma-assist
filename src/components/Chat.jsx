import { useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { Menu, X, Package } from "lucide-react"
import ChatMessage from "./ChatMessage"
import QueryHistory from "./QueryHistory"

import {
  updateInput,
  toggleHistory,
  addUserMessage,
  addQueryHistory,
  fetchAssistantResponse,
  fetchChatHistory,
  resetChat,
  clearError,
  updateStreamingText,
  completeStreaming,
  cancelStreaming,
  updateMessageContent,
  setLoading,
} from "../store/chatSlice"
import { simulateStreaming } from "../utils/streamingUtils"

import { logoutUser } from "../store/authSlice"

// Role-based suggestions
const PHARMACIST_SUGGESTIONS = [
  "What is the dosage for paracetamol?",
  "What are the side effects of ibuprofen?",
  "Are there any drug interactions with warfarin?",
  "What are the storage conditions for insulin?",
  "What are the contraindications for aspirin?",
]

const WAREHOUSE_SUGGESTIONS = [
  "What is the current stock level of paracetamol?",
  "Where is ibuprofen stored in the warehouse?",
  "What is the expiry date for the latest batch of warfarin?",
  "How should insulin be stored in the warehouse?",
  "What is the reorder point for aspirin?",
]

export default function Chat({ onSwitchToAdmin, userRole }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const messagesEndRef = useRef(null)

  /* -------------------- Redux State -------------------- */
  const {
    messages,
    input,
    isLoading,
    queryHistory,
    showHistory,
    error,
    streamingMessageId,
    streamingText,
    isStreaming,
  } = useSelector((state) => state.chat)
  const { user, isLoading: authLoading } = useSelector((state) => state.auth)
  
  // Refs for streaming control
  const streamingCancelRef = useRef(null)
  const minLoadingTimerRef = useRef(null)
  
  // Determine role from prop or user state (warehouse route passes "warehouse", chat route uses user.role)
  const actualRole = userRole || user?.role || "pharmacist"
  const isWarehouse = actualRole === "warehouse"
  
  // Get suggestions based on role
  const suggestions = isWarehouse ? WAREHOUSE_SUGGESTIONS : PHARMACIST_SUGGESTIONS

  /* -------------------- Effects -------------------- */
  
  // Fetch chat history when user logs in or component mounts
  useEffect(() => {
    if (user?.uid) {
      // Fetch chat history when user is available and no messages are loaded
      // This ensures history is loaded on login
      if (messages.length === 0 && !isLoading && !isStreaming) {
        console.log("Fetching chat history for user:", user.email)
        dispatch(fetchChatHistory(user))
      }
    } else {
      // User logged out, reset chat state
      dispatch(resetChat())
    }
  }, [user?.uid, dispatch]) // Fetch when user changes
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, streamingText])
  
  // Handle streaming when response is received and message is ready
  useEffect(() => {
    if (streamingMessageId && !isStreaming) {
      // Find the message that needs streaming
      const streamingMessage = messages.find(msg => msg.id === streamingMessageId && msg.fullText && (!msg.content || msg.content === ""))
      if (streamingMessage && streamingMessage.fullText) {
        // Calculate remaining minimum time (3.5 seconds total from message timestamp)
        const messageTimestamp = new Date(streamingMessage.timestamp).getTime()
        const elapsedTime = Date.now() - messageTimestamp
        const remainingMinTime = Math.max(0, 3500 - elapsedTime)
        
        // Wait for remaining minimum time, then start streaming
        const timer = setTimeout(() => {
          if (!isStreaming) { // Double check streaming hasn't started
            handleStreamingResponse(streamingMessage.fullText, streamingMessageId)
          }
        }, remainingMinTime)
        
        return () => clearTimeout(timer)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamingMessageId, messages, isStreaming])
  
  // Cleanup streaming on unmount or new request
  useEffect(() => {
    return () => {
      if (streamingCancelRef.current) {
        streamingCancelRef.current()
        streamingCancelRef.current = null
      }
      if (minLoadingTimerRef.current) {
        clearTimeout(minLoadingTimerRef.current)
        minLoadingTimerRef.current = null
      }
    }
  }, [])

  /* -------------------- Handlers -------------------- */
  const handleSend = async () => {
    if (!input.trim() || isLoading || isStreaming) return

    // Cancel any ongoing streaming
    if (streamingCancelRef.current) {
      streamingCancelRef.current()
      streamingCancelRef.current = null
    }
    if (minLoadingTimerRef.current) {
      clearTimeout(minLoadingTimerRef.current)
      minLoadingTimerRef.current = null
    }
    dispatch(cancelStreaming())

    const timestamp = new Date().toISOString()
    const messageId = Date.now()
    const userQuery = input.trim()
    const requestStartTime = Date.now()

    dispatch(
      addUserMessage({
        id: messageId,
        type: "user",
        content: userQuery,
        timestamp,
      })
    )

    dispatch(
      addQueryHistory({
        id: messageId,
        query: userQuery,
        timestamp,
        user: user?.email,
      })
    )

    dispatch(updateInput(""))

    // Minimum loading time (3.5 seconds)
    const MIN_LOADING_TIME = 3500

    try {
      await dispatch(fetchAssistantResponse({ query: userQuery, user })).unwrap()
      // Message is created by slice with fullText
      // The useEffect will detect it and start streaming after minimum time
    } catch (error) {
      // Error handling with minimum loading time
      dispatch(setLoading(false))
      // const elapsedTime = Date.now() - requestStartTime
      
      // if (elapsedTime >= MIN_LOADING_TIME) {
      //   // Minimum time already passed, show error immediately
      //   dispatch(setLoading(false))
      // } else {
      //   // Wait for minimum time before showing error
      //   minLoadingTimerRef.current = setTimeout(() => {
      //     dispatch(setLoading(false))
      //     minLoadingTimerRef.current = null
      //   }, MIN_LOADING_TIME - elapsedTime)
      // }
      // Error message already added by slice
    }
  }
  
  const handleStreamingResponse = (fullText, messageId) => {
    // Cancel any existing streaming
    if (streamingCancelRef.current) {
      streamingCancelRef.current()
      streamingCancelRef.current = null
    }
    
    // Start streaming state
    dispatch({
      type: 'chat/startStreaming',
      payload: { messageId }
    })
    
    // Simulate streaming (minimum time already handled by caller)
    streamingCancelRef.current = simulateStreaming(
      fullText,
      (displayedText, isComplete) => {
        dispatch(updateStreamingText(displayedText))
        dispatch(updateMessageContent({ messageId, content: displayedText }))
        
        if (isComplete) {
          // Streaming complete
          dispatch(completeStreaming({ messageId, text: displayedText }))
          dispatch(setLoading(false))
          streamingCancelRef.current = null
        }
      },
      {
        chunkDelay: 40, // 40ms per chunk (~25 chunks/sec, similar to ChatGPT)
        minDelay: 0, // Minimum time already handled
      }
    )
  }
  
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleHistoryToggle = () => {
    dispatch(toggleHistory(!showHistory))
  }

  const handleSignOut = async () => {
    try {
      await dispatch(logoutUser()).unwrap()
      navigate("/login")
    } catch (error) {
      console.error("Logout error:", error)
      // Still navigate to login even if logout fails
      navigate("/login")
    }
  }

  /* -------------------- Render -------------------- */
  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div
        className={`${showHistory ? "w-80" : "w-16"
          } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}
      >
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={handleHistoryToggle}
            className={`w-full btn btn-secondary flex items-center justify-center ${showHistory ? "gap-2" : ""}`}
            aria-label={showHistory ? "Close sidebar" : "Open sidebar"}
            title={showHistory ? "Close sidebar" : "Open sidebar"}
          >
            {showHistory ? (
              <>
                <X className="w-5 h-5" />
                <span>Close</span>
              </>
            ) : (
              <Menu className="w-5 h-5" />
            )}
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

          {showHistory && (
            <>
              {user?.role === "admin" && (
                <button
                  onClick={() => navigate("/admin")}
                  className="btn btn-secondary w-full mb-2 text-sm"
                >
                  Admin Dashboard
                </button>
              )}
              {(user?.role === "warehouse" || user?.role === "admin") && (
                <button
                  onClick={() => navigate("/inventory")}
                  className="btn btn-secondary w-full mb-2 text-sm flex items-center justify-center gap-2"
                >
                  <Package className="w-4 h-4" />
                  Inventory
                </button>
              )}
              <button
                onClick={handleSignOut}
                disabled={authLoading}
                className="btn btn-secondary w-full text-sm"
              >
                {authLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing out...
                  </span>
                ) : (
                  "Sign Out"
                )}
              </button>
            </>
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
            {isWarehouse
              ? "Ask questions about inventory, stock levels, and warehouse operations"
              : "Ask questions about medications, dosages, and pharmaceutical information"}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {messages.length === 0 ? (
            <EmptyState dispatch={dispatch} suggestions={suggestions} />
          ) : (
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((message) => {
                // Use streaming text if this message is currently streaming
                const displayMessage = message.id === streamingMessageId && isStreaming && streamingText
                  ? { ...message, content: streamingText }
                  : message
                return <ChatMessage key={message.id} message={displayMessage} />
              })}
              {isLoading ? <LoadingIndicator />
              :error && !isLoading && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-red-800">Error</p>
                      <p className="text-sm text-red-700 mt-1">{error}</p>
                      <button
                        onClick={() => dispatch(clearError())}
                        className="mt-2 text-xs text-red-600 hover:text-red-800 underline"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="bg-white border-t border-gray-200 px-6 py-4">
          <div className="max-w-3xl mx-auto flex space-x-3">
            <input
              type="text"
              className="input flex-1"
              placeholder={isWarehouse
                ? "Ask about inventory, stock levels, warehouse operations..." 
                : "Ask about medications, dosages, side effects..."}
              value={input}
              onChange={(e) => dispatch(updateInput(e.target.value))}
              onKeyDown={handleKeyPress}
              disabled={isLoading || isStreaming}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || isStreaming || !input.trim()}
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

function EmptyState({ dispatch, suggestions }) {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="max-w-2xl w-full px-6">
        <div className="text-center mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Get started with a question</h2>
          <p className="text-sm text-gray-600">Choose a suggestion below or type your own question</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              className="card p-4 text-left hover:shadow-md transition-shadow text-sm text-gray-700 hover:text-primary-600 hover:border-primary-300 border border-gray-200"
              onClick={() => dispatch(updateInput(suggestion))}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function LoadingIndicator() {
  return (
    <div className="flex items-center space-x-3 text-gray-600">
      <div className="flex space-x-1">
        <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
        <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
        <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
      </div>
      <span className="text-sm">Getting response...</span>
    </div>
  )
}
