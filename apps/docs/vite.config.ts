import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

function normalizeBase(base: string): string {
  const trimmed = base.trim()
  if (!trimmed || trimmed === '/') return '/'
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`
}

/** Copy the built SPA shell to 404.html so GitHub Pages serves deep links. */
function spaFallbackPlugin(outDir: string): Plugin {
  return {
    name: 'minis-docs-spa-fallback',
    apply: 'build',
    closeBundle() {
      const html = readFileSync(resolve(outDir, 'index.html'), 'utf8')
      writeFileSync(resolve(outDir, '404.html'), html, 'utf8')
    },
  }
}

export default defineConfig(({ command }) => {
  // Production builds default to the GitHub Pages project subpath. Override with
  // DOCS_BASE (for example DOCS_BASE=/ yarn build) and keep local dev at the root.
  const base = command === 'build' ? normalizeBase(process.env.DOCS_BASE ?? '/minis/') : '/'
  const outDir = resolve(import.meta.dirname, '../../docs-static')

  return {
    base,
    publicDir: resolve(import.meta.dirname, '../../assets/brand'),
    plugins: [react(), tailwindcss(), spaFallbackPlugin(outDir)],
    server: { allowedHosts: true },
    preview: { allowedHosts: true },
    build: {
      outDir,
      emptyOutDir: true,
      rolldownOptions: {
        output: {
          codeSplitting: {
            includeDependenciesRecursively: false,
            groups: [
              { name: 'react', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/, maxSize: 400000 },
              { name: 'minis', test: /[\\/]packages[\\/]minis[\\/]dist[\\/]/, maxSize: 400000 },
              { name: 'vendor', test: /[\\/]node_modules[\\/]/, maxSize: 400000 },
            ],
          },
        },
      },
    },
  }
})
