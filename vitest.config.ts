import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const src = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const minisManifest = JSON.parse(readFileSync(new URL('./packages/minis/package.json', import.meta.url), 'utf8')) as {
  version: string
}

export default defineConfig({
  define: {
    __MINIS_VERSION__: JSON.stringify(minisManifest.version),
  },
  resolve: {
    // Tests run directly against sources so unit feedback does not require a prior build.
    alias: {
      '@macrox-pro/minis/router-tanstack': src('./packages/minis/src/navigation/tanstack.tsx'),
      '@macrox-pro/minis/unibridge': src('./packages/minis/src/unibridge/index.ts'),
      '@macrox-pro/minis': src('./packages/minis/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: [src('./vitest.setup.ts')],
    include: ['packages/*/src/**/*.test.{ts,tsx}', 'apps/*/src/**/*.test.{ts,tsx}'],
  },
})
