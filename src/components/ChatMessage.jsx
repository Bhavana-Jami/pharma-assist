import { useState } from "react"
import LowConfidenceAlert from "./LowConfidenceAlert.jsx"

export default function ChatMessage({ message }) {
  const [showSources, setShowSources] = useState(false)

  if (message.type === "user") {
    return (
      <div className="flex justify-end">
        <div className="bg-slate-300 px-4 py-3 rounded-2xl rounded-tr-sm max-w-2xl shadow-sm">
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
      </div>
    )
  }

  if (message.type === "error") {
    return (
      <div className="flex justify-start">
        <div className="card max-w-2xl p-4 border-l-4 border-red-500 bg-red-50">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800 mb-1">Error</p>
              <p className="text-sm text-red-700 leading-relaxed">{message.content}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (message.isLowConfidence) {
    return <LowConfidenceAlert />
  }
  function cleanResponse(text = "") {
    if (!text) return ""
    return text.split("[")[0].trim()
  }
  
  const displayText = cleanResponse(message.content || "")
  const isStreaming = message.isStreaming && displayText.length > 0
  
  return (
    <div className="flex justify-start">
      <div className="bg-blue-300 px-4 py-3 rounded-2xl rounded-tl-sm max-w-2xl shadow-sm">
        <div className="flex items-start space-x-3">
          <div className="bg-primary-600 px-4 py-3 rounded-2xl rounded-tr-sm max-w-2xl shadow-sm">
            <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-900 leading-relaxed">
              {displayText}
              {isStreaming && <span className="inline-block w-2 h-4 bg-primary-600 ml-1 animate-pulse">|</span>}
            </p>

            {/* {message.confidence && (
              <div className="mt-3 flex items-center space-x-2">
                <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${
                      message.confidence > 0.8
                        ? "bg-green-500"
                        : message.confidence > 0.6
                          ? "bg-yellow-500"
                          : "bg-red-500"
                    }`}
                    style={{ width: `${message.confidence * 100}%` }}
                  ></div>
                </div>
                <span className="text-xs text-gray-600">{Math.round(message.confidence * 100)}% confidence</span>
              </div>
            )} */}

            {message.sources && message.sources.length > 0 && (
              <div className="mt-3">
                <button
                  onClick={() => setShowSources(!showSources)}
                  className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>
                    {showSources ? "Hide" : "Show"} Sources ({message.sources.length})
                  </span>
                </button>

                {showSources && (
                  <div className="mt-2 space-y-1">
                    {message.sources.map((source, idx) => (
                      <div key={idx} className="text-xs text-gray-600 pl-5">
                        • {source}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
