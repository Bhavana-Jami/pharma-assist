import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { doc, setDoc, getDoc, arrayUnion, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";

/**
 * Simulated RAG / assistant response
 */
export const fetchAssistantResponse = createAsyncThunk(
  "chat/fetchAssistantResponse",
  async ({ query, user }, { rejectWithValue }) => {
    try {
      let aiResponse
      
      // Try to fetch response from API
      try {
        const response = await fetch(
          `https://nixon-unguyed-toweringly.ngrok-free.dev/chat`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              // "ngrok-skip-browser-warning": "true"
            },
            body: JSON.stringify({ query }),
          }
        )
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        aiResponse = await response.json()
        console.log("airesponse", aiResponse);
      } catch (fetchError) {
        // Handle network errors
        if (fetchError.message.includes("Failed to fetch") || fetchError.name === "TypeError") {
          throw new Error("Unable to connect to the server. Server might be down. Please try again later. Contact admin if the problem persists.");
        }
        throw fetchError
      }

      if (!user?.uid) {
        throw new Error("User not available")
      }

      // Save to Firestore - ensure each user's chat is stored in their own document
      try {
        const chatDocRef = doc(db, "chats", user.uid)
        const chatDoc = await getDoc(chatDocRef)
        
        const timestamp = new Date().toISOString()
        const chatEntry = {
          query,
          answer: aiResponse.answer,
          timestamp,
          userEmail: user.email,
          role: user.role || "pharmacist", // Store role for analytics
        }
        
        if (chatDoc.exists()) {
          // Document exists, append to existing chatHistory
          await setDoc(
            chatDocRef,
            {
              email: user.email,
              updatedAt: new Date(),
              chatHistory: arrayUnion(chatEntry),
            },
            { merge: true }
          )
        } else {
          // Document doesn't exist, create new one
          await setDoc(chatDocRef, {
            email: user.email,
            createdAt: new Date(),
            updatedAt: new Date(),
            chatHistory: [chatEntry],
          })
        }
        console.log("Chat history saved successfully")
      } catch (firestoreError) {
        // Log but don't fail the request if Firestore fails
        console.error("Firestore write error (non-critical):", firestoreError)
      }

      return aiResponse
    } catch (err) {
      console.error("Chat error:", err)
      // Return user-friendly error message
      const errorMessage = err.message || "An unexpected error occurred. Please try again."
      return rejectWithValue(errorMessage)
    }
  }
)
export const fetchChatHistory = createAsyncThunk(
  "chat/fetchChatHistory",
  async (user, { rejectWithValue }) => {
    try {
      if (!user?.uid) {
        throw new Error("User not available");
      }

      const chatDocRef = doc(db, "chats", user.uid)
      const snap = await getDoc(chatDocRef)
      
      if (!snap.exists()) {
        console.log("No chat history found for user")
        return []
      }

      const data = snap.data()
      const chatHistory = data.chatHistory || []
      
      // Sort by timestamp (oldest first) to maintain chronological order
      const sortedHistory = chatHistory.sort((a, b) => {
        const timeA = new Date(a.timestamp || 0).getTime()
        const timeB = new Date(b.timestamp || 0).getTime()
        return timeA - timeB
      })
      
      console.log(`Loaded ${sortedHistory.length} chat history entries for user`)
      return sortedHistory

    } catch (err) {
      console.error("Error fetching chat history:", err)
      return rejectWithValue(err.message);
    }
  }
);
const chatSlice = createSlice({
  name: "chat",
  initialState: {
    messages: [],
    input: "",
    isLoading: false,
    queryHistory: [],
    showHistory: false,
    response: null,
    error: null,
    // Streaming state
    streamingMessageId: null,
    streamingText: "",
    isStreaming: false,
  },
  reducers: {
    updateInput: (state, action) => {
      state.input = action.payload
    },
    toggleHistory: (state) => {
      state.showHistory = !state.showHistory
    },
    addUserMessage: (state, action) => {
      state.messages.push(action.payload)
    },
    addQueryHistory: (state, action) => {
      state.queryHistory.unshift(action.payload)
    },
    resetChat: (state) => {
      state.messages = []
      state.queryHistory = []
      state.input = ""
      state.isLoading = false
      state.error = null
      state.streamingMessageId = null
      state.streamingText = ""
      state.isStreaming = false
    },
    clearError: (state) => {
      state.error = null
    },
    startStreaming: (state, action) => {
      state.isStreaming = true
      state.streamingMessageId = action.payload.messageId
      state.streamingText = ""
    },
    updateStreamingText: (state, action) => {
      state.streamingText = action.payload
    },
    completeStreaming: (state, action) => {
      const messageId = action.payload.messageId
      const finalText = action.payload.text
      
      // Update the message with final text
      const messageIndex = state.messages.findIndex(msg => msg.id === messageId)
      if (messageIndex !== -1) {
        state.messages[messageIndex].content = finalText
      }
      
      state.isStreaming = false
      state.streamingMessageId = null
      state.streamingText = ""
    },
    cancelStreaming: (state) => {
      state.isStreaming = false
      state.streamingMessageId = null
      state.streamingText = ""
    },
    updateMessageContent: (state, action) => {
      const { messageId, content } = action.payload
      const messageIndex = state.messages.findIndex(msg => msg.id === messageId)
      if (messageIndex !== -1) {
        state.messages[messageIndex].content = content
        // Remove isStreaming flag once content starts appearing
        if (content && state.messages[messageIndex].isStreaming) {
          state.messages[messageIndex].isStreaming = false
        }
      }
    },
    addStreamingMessage: (state, action) => {
      state.messages.push(action.payload)
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChatHistory.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchChatHistory.fulfilled, (state, action) => {
        state.isLoading = false;

        const chatHistory = action.payload || []
        
        // Convert chat history to messages format
        const loadedMessages = chatHistory.flatMap((item, index) => {
          const baseId = `history-${index}`
          return [
            {
              id: `${baseId}-user`,
              type: "user",
              content: item.query,
              timestamp: item.timestamp,
            },
            {
              id: `${baseId}-assistant`,
              type: "assistant",
              content: item.answer,
              timestamp: item.timestamp,
            },
          ]
        })
        
        // Also populate queryHistory for sidebar
        state.queryHistory = chatHistory.map((item, index) => ({
          id: `history-${index}`,
          query: item.query,
          timestamp: item.timestamp,
          user: item.userEmail || "unknown",
        }))
        
        state.messages = loadedMessages
      })
      .addCase(fetchChatHistory.rejected, (state) => {
        state.isLoading = false
        // Don't show error, just leave messages empty if fetch fails
      })
      .addCase(fetchAssistantResponse.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        // Cancel any ongoing streaming
        state.isStreaming = false;
        state.streamingMessageId = null;
        state.streamingText = "";
      })
      .addCase(fetchAssistantResponse.fulfilled, (state, action) => {
        // Don't set isLoading to false yet - wait for minimum loading time
        // The streaming will handle setting isLoading to false
        
        const messageId = Date.now();
        const fullText = action.payload.answer || "";
        
        // Add placeholder message that will be updated during streaming
        state.messages.push({
          id: messageId,
          type: "assistant",
          content: "", // Will be populated during streaming
          fullText: fullText, // Store full text for streaming
          timestamp: new Date().toISOString(),
          isStreaming: true,
        });
        
        // Store streaming info (will be used by component to start streaming)
        state.streamingMessageId = messageId;
        state.streamingText = "";
        state.isStreaming = false; // Will be set to true when streaming starts
      })
      .addCase(fetchAssistantResponse.rejected, (state, action) => {
        // Don't set isLoading to false yet - wait for minimum loading time
        // Error will be shown after minimum delay
        state.error = action.payload || "Failed to get response. Please check your internet connection and ensure the server is running.";
        
        // Cancel streaming
        state.isStreaming = false;
        state.streamingMessageId = null;
        state.streamingText = "";
        
        // Add error message to chat (will be shown after minimum time)
        state.messages.push({
          id: Date.now(),
          type: "error",
          content: action.payload || "Failed to get response. The server may be down. Please try again later.",
          timestamp: new Date().toISOString(),
        });
      });
  },
})

export const {
  updateInput,
  toggleHistory,
  addUserMessage,
  addQueryHistory,
  resetChat,
  clearError,
  startStreaming,
  updateStreamingText,
  completeStreaming,
  cancelStreaming,
  updateMessageContent,
  setLoading,
  addStreamingMessage,
} = chatSlice.actions

export default chatSlice.reducer
