import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
  build: {
    rollupOptions: {
      output: {
        // Code splitting: separate React libraries into their own vendor chunk
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'react-vendor';
          }
        },
      },
    },
  },
});
