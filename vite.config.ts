import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const { VITE_API_PROXY_TARGET = 'http://127.0.0.1:8000' } = loadEnv(mode, process.cwd(), 'VITE_')
  const targetUrl = new URL(VITE_API_PROXY_TARGET)
  if (targetUrl.protocol !== 'http:' && targetUrl.protocol !== 'https:') {
    throw new Error('VITE_API_PROXY_TARGET must be an HTTP(S) URL.')
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy: {
        '/api': {
          target: VITE_API_PROXY_TARGET,
          changeOrigin: true,
          secure: false,
        },
        '/assets': {
          target: VITE_API_PROXY_TARGET,
          changeOrigin: true,
          secure: false,
        },
        '/files': {
          target: VITE_API_PROXY_TARGET,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
