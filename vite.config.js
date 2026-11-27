import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { instalar } from './server/reservas.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  process.env.MAIZ_ADMIN_PASSWORD = env.MAIZ_ADMIN_PASSWORD || ''
  process.env.DATABASE_URL = env.DATABASE_URL || ''

  return {
    plugins: [vue(), { name: 'reservaciones', configureServer: instalar, configurePreviewServer: instalar }],
  }
})
