import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Copies src/assets into dist/ so root-relative URLs like
    // "/src/assets/images/..." still resolve in production builds.
    {
      name: 'copy-unbundled-src-assets',
      apply: 'build' as const,
      closeBundle(error?: Error): void {
        if (error) {
          return
        }
        const distDir = path.resolve(import.meta.dirname, 'dist')
        const srcAssets = path.resolve(import.meta.dirname, 'src/assets')
        const distAssets = path.resolve(distDir, 'src/assets')
        if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
          fs.cpSync(srcAssets, distAssets, { recursive: true, force: true })
        }
      },
    },
  ],
})
