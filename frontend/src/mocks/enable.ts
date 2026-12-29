/**
 * MOCKED API switch. Runs only in dev, or in the separate `prototype` build (`npm run build:prototype`),
 * and only when VITE_USE_MOCKS=true. A normal release build (mode `production`) is false on both counts,
 * so the bundler removes the fake API from it.
 */
export async function enableMocks() {
  if (!(import.meta.env.DEV || import.meta.env.MODE === 'prototype') || import.meta.env.VITE_USE_MOCKS !== 'true') return
  const { worker } = await import('./browser')
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
}
