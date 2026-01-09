import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { doc, setDoc, getDoc, arrayUnion } from "firebase/firestore";
import { db } from "../../firebase";

/**
 * Simulated RAG / assistant response
 */
export const fetchAssistantResponse = createAsyncThunk(
  "chat/fetchAssistantResponse",
  async ({ query, user }, { rejectWithValue }) => {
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
      const aiResponse = await response.json()
      console.log("airesponse", aiResponse);

      if (!user?.uid) {
        throw new Error("User not available")
      }


      await setDoc(
        doc(db, "chats", user.uid),
        {
          email: user.email,
          updatedAt: new Date(),
          chatHistory: arrayUnion({
            query,
            answer: aiResponse.answer,
            timestamp: new Date().toISOString(),
          }),
        },
        { merge: true }
      );

      console.log("Firestore write successful")

      return aiResponse
    } catch (err) {
      console.error("Firestore error:", err)
      return rejectWithValue(err.message)
    }
  }
)
export const fetchChatHistory = createAsyncThunk(
  "chat/fetchChatHistory",
  async (user, { rejectWithValue }) => {
    try {
      if (!user?.uid) throw new Error("User not available");

      const snap = await getDoc(doc(db, "chats", user.uid));
      console.log("snap", snap)
      console.log("snap data", snap.data().chatHistory)
      if (!snap.exists()) return [];


      return snap.data().chatHistory || [];

    } catch (err) {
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
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChatHistory.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchChatHistory.fulfilled, (state, action) => {
        state.isLoading = false;

        state.messages = action.payload.flatMap((item, index) => [
          {
            id: `user-${index}`,
            type: "user",
            content: item.query,
            timestamp: item.timestamp,
          },
          {
            id: `assistant-${index}`,
            type: "assistant",
            content: item.answer,
            timestamp: item.timestamp,
          },
        ]);
      })
      .addCase(fetchAssistantResponse.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAssistantResponse.fulfilled, (state, action) => {
        state.isLoading = false;

        state.messages.push({
          id: Date.now(),
          type: "assistant",
          content: action.payload.answer,
          timestamp: new Date().toISOString(),
        });
      })
      .addCase(fetchAssistantResponse.rejected, (state) => {
        state.isLoading = false;
      });
  },
})

export const {
  updateInput,
  toggleHistory,
  addUserMessage,
  addQueryHistory,
  resetChat,
} = chatSlice.actions

export default chatSlice.reducer
