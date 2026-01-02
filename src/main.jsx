import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { store } from "./store/store.js"
import { Provider } from 'react-redux'
import AuthListener from './components/AuthListener.jsx'
import { BrowserRouter } from 'react-router-dom'
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <AuthListener>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthListener>
    </Provider>
  </React.StrictMode>
)
