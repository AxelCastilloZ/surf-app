import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig(({ command }) => ({
  plugins: [reactRouter(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  ssr: {
    // Bundle all deps into the SSR build for production (Vercel), exactly as before.
    // In dev, leave Vite's default externalization so the SSR dev server works
    // (noExternal:true breaks dev: CJS deps like React's jsx-dev-runtime throw
    // "module is not defined"). This keeps local and production both correct.
    noExternal: command === 'build' ? true : undefined,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('@supabase') || id.includes('supabase-js'))
            return 'vendor-supabase'
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
}))
