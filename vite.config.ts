import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  build: { outDir: 'dist/client' },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:' + (loadEnv(mode, process.cwd(), 'PORT').PORT || '3001'),
        timeout: 250000,
      },
    },
  },
}))
