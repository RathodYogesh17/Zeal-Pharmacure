import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Rename built dist/index.html -> dist/app.html after production bundling so Vercel's
 * static filesystem does not shadow `/` before bot User-Agent rewrites in vercel.json.
 */
function renameRootHtmlForBotRouting(): Plugin {
  return {
    name: 'rename-root-html-for-bot-routing',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, 'dist')
      const indexHtml = path.join(distDir, 'index.html')
      const appHtml = path.join(distDir, 'app.html')
      if (fs.existsSync(indexHtml)) {
        fs.renameSync(indexHtml, appHtml)
      }
    },
  }
}

// Zeal Pharma Website Vite Configuration
export default defineConfig({
  plugins: [react(), renameRootHtmlForBotRouting()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)/,
              priority: 20,
            },
            {
              name: 'vendor-icons',
              test: /node_modules[\\/]lucide-react/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})

