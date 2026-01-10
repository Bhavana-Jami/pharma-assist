import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { auth, db } from "../../firebase"

/* ---------------- LOGIN ---------------- */

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      const user = cred.user

      const snap = await getDoc(doc(db, "users", user.uid))
      const role = snap.exists() ? snap.data().role : "pharmacist"

      return {
        uid: user.uid,
        email: user.email,
        role,
      }
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

/* ---------------- REGISTER ---------------- */

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async ({ email, password, role }, { rejectWithValue }) => {
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      const user = cred.user

      await setDoc(doc(db, "users", user.uid), {
        email,
        role,
        createdAt: new Date(),
      })

      return {
        uid: user.uid,
        email,
        role,
      }
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

/* ---------------- LOGOUT ---------------- */

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await signOut(auth)
      return true
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

/* ---------------- SLICE ---------------- */

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    isAuthenticated: false,
    isLoading: true,

    // login form
    loginEmail: "",
    loginPassword: "",
    loginLoading: false,
    loginError: null,

    // register form
    registerEmail: "",
    registerPassword: "",
    confirmPassword: "",
    registerRole: "pharmacist",
    registerLoading: false,
    registerError: null,
  },
  reducers: {
    setAuthUser: (state, action) => {
      state.user = action.payload
      state.isAuthenticated = !!action.payload
      state.isLoading = false
    },
    clearAuthUser: (state) => {
      state.user = null
      state.isAuthenticated = false
      state.isLoading = false
    },
    updateField: (state, action) => {
      state[action.payload.field] = action.payload.value
    },
    resetForm: (state) => {
      state.loginEmail = ""
      state.loginPassword = ""
      state.registerEmail = ""
      state.registerPassword = ""
      state.confirmPassword = ""
      state.registerRole = "pharmacist"
      state.loginError = null
      state.registerError = null
    },
  },
  extraReducers: (builder) => {
    builder
      // LOGIN
      .addCase(loginUser.pending, (state) => {
        state.loginLoading = true
        state.loginError = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loginLoading = false
        state.user = action.payload
        state.isAuthenticated = true
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loginLoading = false
        state.loginError = action.payload
      })

      // REGISTER
      .addCase(registerUser.pending, (state) => {
        state.registerLoading = true
        state.registerError = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.registerLoading = false
        state.user = action.payload
        state.isAuthenticated = true
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerLoading = false
        state.registerError = action.payload
      })

      // LOGOUT
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.isAuthenticated = false
        state.isLoading = false
      })
      .addCase(logoutUser.rejected, (state) => {
        state.isLoading = false
        // Still clear user on logout error
        state.user = null
        state.isAuthenticated = false
      })
  },
})

export const {
  setAuthUser,
  clearAuthUser,
  updateField,
  resetForm,
} = authSlice.actions

export default authSlice.reducer
