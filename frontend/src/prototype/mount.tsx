import { createRoot } from 'react-dom/client'
import './prototype.css'

/**
 * Only imported by `vite build --mode prototype` (see main.tsx), so none of this is in a release build.
 * Puts a "Prototype, fake data" strip on every screen. It lives in its own React root, outside the app,
 * so it cannot be hidden by a screen or a layout.
 */
export function mountPrototypeBanner() {
  document.documentElement.setAttribute('data-prototype', '')
  const host = document.createElement('div')
  host.id = 'prototype-banner-root'
  document.body.prepend(host)
  createRoot(host).render(<Banner />)
}

function Banner() {
  function startAgain() {
    // The fake database lives in this tab's session storage. Clearing it restores the sample people.
    sessionStorage.clear()
    window.location.assign('/')
  }
  return (
    <div role="region" aria-label="Prototype notice" className="proto-banner">
      <p><strong>Prototype, fake data.</strong> Nothing here is real and nothing is saved.</p>
      <button type="button" onClick={startAgain}>Start again</button>
    </div>
  )
}
