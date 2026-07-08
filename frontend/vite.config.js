import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    }
  },
  server: {
    port: 5173,
    strictPort: false,
    open: true,
    // 👇 Add this to support client-side routing
    historyApiFallback: true
  },
  json: {
    stringify: true
  }
});
