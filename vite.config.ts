import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // 转发所有 /api 请求
      '/api': {
        target: 'https://localhost:7071',
        changeOrigin: true,
        secure: false,  // 忽略自签名 HTTPS 证书
      },
      // 转发静态文件访问 /uploads
      '/uploads': {
        target: 'https://localhost:7071',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
