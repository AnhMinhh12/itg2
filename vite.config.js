import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: `http://127.0.0.1:${process.env.ITG_API_PORT || 4000}`,
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/zrender')) return 'zrender'
          if (id.includes('node_modules/echarts')) return 'echarts'
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'react-vendor'
          if (id.includes('node_modules/lucide-react')) return 'icons'
          if (id.includes('node_modules/read-excel-file') || id.includes('node_modules/qrcode')) return 'office-qr'
        },
      },
    },
  },
})
