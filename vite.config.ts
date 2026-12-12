import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { version } from './package.json'

const release = { version, build: Date.now() }

export default defineConfig({
  define: { __RELEASE__: JSON.stringify(release) },
  plugins: [react(), tailwindcss(), {
    name: 'site-version',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify(release) })
    },
  }],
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
