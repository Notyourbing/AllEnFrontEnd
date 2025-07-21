import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    proxy: {
      // 转发所有 /api 请求
      '/api': {
        target: 'https://localhost:7071',
        changeOrigin: true,
        secure: false,  // 忽略自签名 HTTPS 证书
        rewrite: (path) => path,  // 不重写路径
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
          'Accept': 'application/json',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
        },
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Sending Request:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from:', req.url, proxyRes.statusCode);
          });
        }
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
