import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    allowedHosts: ['dde6252c-8709-46f9-884c-c7cdb9fc8d8a--5173.southcentralus.adcproxy.io'],
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
