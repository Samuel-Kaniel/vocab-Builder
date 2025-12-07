import React from 'react'
import ReactDOM from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import { ThemeProvider } from './contexts/ThemeContext'
import App from './App.tsx'
import './index.css'

// Initialize Capacitor plugins for mobile
if (Capacitor.isNativePlatform()) {
  import('@capacitor/status-bar').then(({ StatusBar, Style }) => {
    StatusBar.setStyle({ style: Style.Dark })
    StatusBar.setBackgroundColor({ color: '#ffffff' })
  })

  import('@capacitor/splash-screen').then(({ SplashScreen }) => {
    SplashScreen.hide()
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>,
)

