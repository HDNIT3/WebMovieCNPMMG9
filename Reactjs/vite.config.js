import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, dirname(fileURLToPath(import.meta.url)), '')
  const proxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:3000'

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] })
    ],
    server: {
      proxy: {
        '/auth': proxyTarget,
        '/user': proxyTarget,
        '/movies': proxyTarget,
        '/genres': proxyTarget,
        '/promotions': proxyTarget,
        '/services': proxyTarget,
        '/showtimes': proxyTarget,
        '/auditoriums': proxyTarget,
        '/seats': proxyTarget,
        '/seat-types': proxyTarget
      }
    }
  }
})

