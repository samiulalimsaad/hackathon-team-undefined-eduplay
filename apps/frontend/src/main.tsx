import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { SWRConfig } from 'swr'
import './index.css'
import { routeTree } from './routeTree.gen'
import { fetcher } from './api/client'
import { MotionConfigProvider } from './lib/motion/MotionConfigProvider'
import { SoundProvider } from './lib/sound/SoundProvider'

const router = createRouter({ routeTree })

// Register the router instance for full type-safety across the app.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SWRConfig value={{ fetcher }}>
      <SoundProvider>
        <MotionConfigProvider>
          <RouterProvider router={router} />
        </MotionConfigProvider>
      </SoundProvider>
    </SWRConfig>
  </StrictMode>,
)
