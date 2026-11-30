import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Situs di GitHub Pages ada di subfolder: https://firmansyahms.github.io/Scandinavian-Residence/
// Saat `npm run dev`, aplikasi tetap jalan di root (http://localhost:5173/).
const REPO_BASE = '/Scandinavian-Residence/'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? REPO_BASE : '/',
  plugins: [
    react(),
    {
      // GitHub Pages tidak tahu routing React. Salin index.html ke 404.html
      // agar refresh di /masuk, /app/sewa, dll. tetap membuka aplikasi.
      name: 'spa-404-fallback',
      apply: 'build',
      closeBundle() {
        const out = resolve(process.cwd(), 'dist')
        copyFileSync(resolve(out, 'index.html'), resolve(out, '404.html'))
      },
    },
  ],
  resolve: { alias: { '@': '/src' } },
}))
