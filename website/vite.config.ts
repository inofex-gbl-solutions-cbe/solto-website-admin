import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Solto defence corporate website. Data comes from the admin API (VITE_API_BASE_URL), workspace VITE_SITE_KEY.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
