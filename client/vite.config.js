import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Monaco editor is huge (~4 MB) — keep it in its own chunk
          'monaco-editor': ['@monaco-editor/react'],
          // Animation library — loaded lazily via framer-motion
          'framer-motion': ['motion/react'],
          // React ecosystem core
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // State management
          'redux-vendor': ['@reduxjs/toolkit', 'react-redux'],
        },
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'axios', '@reduxjs/toolkit', 'react-redux'],
  },
})
