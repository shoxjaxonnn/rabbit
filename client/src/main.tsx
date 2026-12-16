import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { syncLive } from './lib/live'

// Pull real diagnostic results before first paint (bounded so a missing backend never blocks the UI).
void Promise.race([syncLive(), new Promise((r) => setTimeout(r, 1200))]).finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
