import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Yüklenen fotoğraflar "/api/files/..." göreli adresiyle saklanır; geliştirmede API'ye yönlendir.
  // (Canlıda UI ve API aynı alan adında / reverse proxy arkasında olmalı.)
  const apiOrigin = env.VITE_API_URL ? new URL(env.VITE_API_URL).origin : 'http://localhost:5084'

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
    server: {
      proxy: { '/api/files': { target: apiOrigin, changeOrigin: true } },
    },
    preview: {
      proxy: { '/api/files': { target: apiOrigin, changeOrigin: true } },
    },
  }
})
