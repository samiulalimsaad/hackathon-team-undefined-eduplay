import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Must run BEFORE the React plugin so generated route files get Fast Refresh.
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
  ],
  server: {
    port: 5173,
    proxy: {
      // `/api/*` (better-auth + REST) reaches the backend same-origin (no CORS in dev).
      '/api': { target: 'http://localhost:5050', changeOrigin: true },
    },
  },
})
