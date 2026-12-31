import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import { unibridge } from '@unibridge/core/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const minisManifest = JSON.parse(
  readFileSync(new URL('../../packages/minis/package.json', import.meta.url), 'utf8'),
) as { version: string }

const DEFAULT_BUILD_BASE = '/minis/playground/'

function normalizeBase(base: string): string {
  const trimmed = base.trim()
  if (!trimmed || trimmed === '/') return '/'
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`
}

export default defineConfig(({ command }) => {
  // Production builds default to the GitHub Pages subpath. Override with PLAYGROUND_BASE
  // (for example PLAYGROUND_BASE=/ yarn build) and keep local dev at the root.
  const base = command === 'build' ? normalizeBase(process.env.PLAYGROUND_BASE ?? DEFAULT_BUILD_BASE) : '/'

  return {
    base,
    publicDir: resolve(import.meta.dirname, '../../assets/brand'),
    define: {
      __MINIS_VERSION__: JSON.stringify(minisManifest.version),
    },
    server: { allowedHosts: true },
    preview: { allowedHosts: true },
    build: {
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
    plugins: [
      react(),
      unibridge(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.ico',
          'favicon.svg',
          'favicon-32x32.png',
          'apple-touch-icon.png',
          'icon-192.png',
          'logo.png',
        ],
        devOptions: { enabled: false },
        workbox: {
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
        },
        manifest: {
          name: 'MINIS PLAYGROUND',
          short_name: 'MINIS',
          description: 'Mini App and desktop verification sandbox for MINIS',
          display: 'standalone',
          start_url: base,
          scope: base,
          theme_color: '#09090b',
          background_color: '#09090b',
          icons: [
            {
              src: 'favicon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any',
            },
            {
              src: 'icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'logo.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
          ],
        },
      }),
    ],
  }
})
