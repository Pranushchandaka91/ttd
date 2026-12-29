import { defineConfig } from '@playwright/test'

// Runs against the real prototype build (the file the client would be given), not the dev server.
export default defineConfig({
  testDir: './e2e-prototype',
  use: { baseURL: 'http://localhost:4173' },
  webServer: {
    command: 'npm run build:prototype && npm run preview:prototype',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
