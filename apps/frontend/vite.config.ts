import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // `/api/*` (better-auth + REST) reaches the backend same-origin (no CORS in dev).
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
})
