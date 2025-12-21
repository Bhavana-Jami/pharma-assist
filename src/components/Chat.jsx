import { useState, useEffect, useRef } from "react"
import ChatMessage from "./ChatMessage"
import QueryHistory from "./QueryHistory"

export default function Chat({ user, onLogout, onSwitchToAdmin }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [queryHistory, setQueryHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const simulateResponse = async (query) => {
    // Simulate retrieval and generation
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const confidence = Math.random()
    const responses = {
      high: {
        text: "Paracetamol (acetaminophen) is recommended at 500-1000mg every 4-6 hours, not exceeding 4000mg per day. It's used for mild to moderate pain and fever reduction.",
        confidence: 0.95,
        sources: ["Dosage Guidelines - Section 2.1", "Pain Management Protocol - Page 45"],
      },
      medium: {
        text: "Based on available information, the standard dosage for adults is typically 500mg. However, specific patient factors should be considered.",
        confidence: 0.65,
        sources: ["General Medication Guide - Section 4"],
      },
      low: {
        text: null,
        confidence: 0.35,
        sources: [],
      },
    }

    if (confidence > 0.75) return responses.high
    if (confidence > 0.5) return responses.medium
    return responses.low
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // Add to history
    const historyItem = {
      id: Date.now(),
      query: input,
      timestamp: new Date(),
      user: user.name,
    }
    setQueryHistory((prev) => [historyItem, ...prev])

    const response = await simulateResponse(input)

    setIsLoading(false)

    const assistantMessage = {
      id: Date.now() + 1,
      type: "assistant",
      content: response.text,
      confidence: response.confidence,
      sources: response.sources,
      timestamp: new Date(),
      isLowConfidence: !response.text,
    }

    setMessages((prev) => [...prev, assistantMessage])
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${showHistory ? "w-80" : "w-16"} bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}
      >
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="w-full btn btn-secondary text-left flex items-center justify-center"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            {showHistory && <span className="ml-2">History</span>}
          </button>
        </div>

        {showHistory && <QueryHistory queries={queryHistory} onSelectQuery={(query) => setInput(query)} />}

        <div className="mt-auto p-4 border-t border-gray-200">
          <div className="mb-3">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-700 font-medium text-sm">{user.name[0].toUpperCase()}</span>
              </div>
              {showHistory && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                </div>
              )}
            </div>
          </div>

          {showHistory && onSwitchToAdmin && (
            <button onClick={onSwitchToAdmin} className="btn btn-secondary w-full mb-2 text-sm">
              Admin Dashboard
            </button>
          )}

          {showHistory && (
            <button onClick={onLogout} className="btn btn-secondary w-full text-sm">
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Pharmaceutical Support Assistant</h1>
              <p className="text-sm text-gray-600">
                Ask questions about medications, dosages, and pharmaceutical information
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Start a Conversation</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Ask about drug information, dosages, side effects, or contraindications
                </p>
                <div className="grid grid-cols-1 gap-2 text-left">
                  <button
                    className="card p-3 hover:border-primary-300 transition-colors text-sm"
                    onClick={() => setInput("What is the dosage for paracetamol?")}
                  >
                    What is the dosage for paracetamol?
                  </button>
                  <button
                    className="card p-3 hover:border-primary-300 transition-colors text-sm"
                    onClick={() => setInput("What are the side effects of aspirin?")}
                  >
                    What are the side effects of aspirin?
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading && (
                <div className="flex items-center space-x-2 text-gray-600">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span className="text-sm">Searching knowledge base...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 px-6 py-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex space-x-3">
              <input
                type="text"
                className="input flex-1"
                placeholder="Ask about medications, dosages, side effects..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
              />
              <button onClick={handleSend} disabled={isLoading || !input.trim()} className="btn btn-primary px-6">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
