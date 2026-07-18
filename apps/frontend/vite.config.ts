import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl = env.VITE_BACKEND_URL || 'http://localhost:5000'

  return {
    plugins: [
      // Must run BEFORE the React plugin so generated route files get Fast Refresh.
      tanstackRouter({ target: 'react', autoCodeSplitting: true }),
      react(),
    ],
    server: {
      port: 5173,
      proxy: {
        // `/api/*` (better-auth + REST) reaches the backend same-origin (no CORS in dev).
        '/api': { target: backendUrl, changeOrigin: true },
      },
    },
  }
})
