import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "./chatSlice"
import authReducer from "./authSlice"
import inventoryReducer from "./inventorySlice"
export const store = configureStore({
  reducer: {
    chat: chatReducer,
    auth: authReducer,
    inventory: inventoryReducer,
  },
});
