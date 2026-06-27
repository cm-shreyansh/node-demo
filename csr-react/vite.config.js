import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/react/',

  server: {
    port: 5174,
    allowedHosts: [
      'castepic.com',
      'www.castepic.com',
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false
      },
      '/ssr': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false
      },
      '/css': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false
      },
      '/products-static.html': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false
      },
      '/products-ssg.html': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
