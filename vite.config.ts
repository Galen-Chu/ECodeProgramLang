import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { offlinePlugin } from './pwa/plugin.ts';

// base: './' 讓打包資源以相對路徑載入——GitHub Pages 子路徑與 Firebase Hosting 根路徑皆可直接運行
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), offlinePlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('katex')) return 'katex';
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.spec.{ts,tsx}'],
  },
});
