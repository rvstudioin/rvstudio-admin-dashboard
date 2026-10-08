import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), '')
  const proxyTarget = environment.VITE_API_PROXY_TARGET?.trim()

  return {
    plugins: [react()],
    server: proxyTarget ? { proxy: { '/api/v1': { target: proxyTarget, changeOrigin: true } } } : undefined,
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
      globals: true,
    },
  }
})
