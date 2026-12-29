import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { enableMocks } from './mocks/enable'

enableMocks().then(async () => {
  // Only the prototype build has this; a release build removes the whole branch.
  if (import.meta.env.MODE === 'prototype') (await import('./prototype/mount')).mountPrototypeBanner()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
