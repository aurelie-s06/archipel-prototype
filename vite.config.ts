import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: { '/api.php': 'http://localhost:8787' },
    watch: {
      usePolling: true,
      interval: 300,
    },
  },
  preview: { proxy: { '/api.php': 'http://localhost:8787' } },
})
