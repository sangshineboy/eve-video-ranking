import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  publicDir: false,
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/public/assets/covers/**', '**/cover-archive/**'],
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        rules: 'rules/index.html',
        insights: 'insights/index.html',
        links: 'links/index.html',
      },
    },
  },
})
