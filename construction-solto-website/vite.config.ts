import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import prerender from '@prerenderer/rollup-plugin'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
  // In dev, /api is forwarded to the deployed backend so the browser sees same-origin requests (no CORS setup needed).
  server: {
    proxy: {
      '/api': { target: env.VITE_PROXY_TARGET || 'https://ecom-eng-api.onrender.com', changeOrigin: true, secure: true },
      // uploaded banner images / videos when the backend serves them from its own disk
      '/files': { target: env.VITE_PROXY_TARGET || 'https://ecom-eng-api.onrender.com', changeOrigin: true, secure: true },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    // Prerender needs headless Chrome; skipped on Vercel (set PRERENDER=true to force it).
    ...(process.env.VERCEL && process.env.PRERENDER !== 'true' ? [] : [prerender({
      routes: [
        '/'
      ],
      fallback: true,
      renderer: '@prerenderer/renderer-puppeteer',
      rendererOptions: {
        renderAfterDocumentEvent: 'render-event', // Optional: wait for this event
        renderAfterTime: 5000, // Fallback wait time
      },
    })]),
  ],
  }
})
