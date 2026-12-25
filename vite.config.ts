/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const BACKLOT = process.env.BACKLOT_URL ?? 'http://127.0.0.1:8100'
const MOVIOLA = process.env.MOVIOLA_URL ?? 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    proxy: {
      '/api': { target: BACKLOT, rewrite: (path) => path.replace(/^\/api/, '') },
      '/moviola': { target: MOVIOLA, rewrite: (path) => path.replace(/^\/moviola/, '') },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: { include: ['src/**/*.{ts,tsx}'], exclude: ['src/main.tsx', 'src/test/**'] },
  },
})
