/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { rmSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

/** public/mockServiceWorker.js is only for development and the prototype. Remove it from every other build. */
const dropMockWorker = (): Plugin => {
  let outDir = ''
  return {
    name: 'drop-mock-worker',
    apply: 'build',
    // The folder Vite really writes to, so a changed --outDir cannot leave the worker behind.
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir) },
    closeBundle() { rmSync(path.join(outDir, 'mockServiceWorker.js'), { force: true }) },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'prototype' ? [] : [dropMockWorker()])],
  // The prototype goes to its own folder so it can never be mistaken for, or replace, the release build.
  build: { outDir: mode === 'prototype' ? 'dist-prototype' : 'dist' },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  server: { port: 5173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
}))
