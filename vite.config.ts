import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,        // or "0.0.0.0"
    port: 9003,
    strictPort: true,
    allowedHosts: ["localhost", "127.0.0.1", "eclipseroleplay.dk", "www.eclipseroleplay.dk"],
    proxy: {
      '/auth': {
        target: 'http://localhost:9003',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
