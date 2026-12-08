import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

// Reenvía las peticiones del navegador a Render durante el desarrollo para evitar CORS.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] })
    ],
    server: {
      proxy: env.VITE_APIURI
        ? {
            '/api': {
              target: env.VITE_APIURI,
              changeOrigin: true,
            },
          }
        : {},
    },
  }
})
