import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  
  // SPA fallback for client-side routing
  build: {
    rollupOptions: {
      // Ensure all routes fallback to index.html
      output: {
        inlineDynamicImports: true,
      }
    },
    // Remove console logs in production
    // minify: 'terser'
  },
  
  preview: {
    // Enable SPA fallback for preview server
    open: true,
    port: 3000
  },
  
  // Security headers
  server: {
    headers: {
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    }
  }
})
