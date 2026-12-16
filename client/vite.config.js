import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const stripOrigin = (proxy) => {
  proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));
};

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: stripOrigin,
      },

      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: stripOrigin,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: stripOrigin,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: stripOrigin,
      },
    },
  },
});
