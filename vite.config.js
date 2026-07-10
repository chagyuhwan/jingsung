import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

const projectRoot = resolve(__dirname)
const adminRoot = resolve(projectRoot, 'admin')

export default defineConfig({
  plugins: [react()],
  root: adminRoot,
  base: '/admin/',
  publicDir: false,
  resolve: {
    alias: {
      '@': resolve(projectRoot, 'src'),
    },
  },
  build: {
    outDir: resolve(projectRoot, 'dist/admin'),
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(adminRoot, 'index.html'),
    },
  },
  server: {
    port: 5175,
    strictPort: true,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8788',
        changeOrigin: true,
      },
    },
  },
})
