import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

// Use Vite env var when available; fall back to local mock server for development
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000"

/**
 * GET inventory
 */
export const fetchInventory = createAsyncThunk(
  "inventory/fetchInventory",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch(`${BASE_URL}/inventory`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })

      if (!res.ok) throw new Error("Failed to fetch inventory")
      return await res.json()
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

/**
 * POST buy / restock
 * Backend expects: { drug, qty }
 */
export const buyMedicine = createAsyncThunk(
  "inventory/buyMedicine",
  async ({ drug, qty }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${BASE_URL}/buy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drug, qty }),
      })

      if (!res.ok) throw new Error("Buy request failed")

      return { drug, qty }
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

const inventorySlice = createSlice({
  name: "inventory",
  initialState: {
    medicines: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      /* fetch inventory */
      .addCase(fetchInventory.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchInventory.fulfilled, (state, action) => {
        state.loading = false
        state.medicines = action.payload
      })
      .addCase(fetchInventory.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      /* buy / restock */
      .addCase(buyMedicine.fulfilled, (state, action) => {
        const { drug, qty } = action.payload
        const item = state.medicines.find((m) => m.name === drug)
        if (item) {
          item.stock += qty
        }
      })
  },
})

export default inventorySlice.reducer