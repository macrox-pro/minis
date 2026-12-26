import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { defineMain } from '@storybook/react-vite/node'

export default defineMain({
  stories: ['./*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  // The sidebar follows the locked catalog order; titles outside the order
  // sort alphabetically through the `*` wildcard.
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'Foundation',
        'Typography',
        'Actions',
        'Forms',
        'Collections',
        'Display',
        'Feedback',
        'Overlays',
        'Navigation',
        'Layout',
        '*',
      ],
    },
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  core: {
    disableTelemetry: true,
  },
  viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()]
    config.resolve = {
      ...config.resolve,
      alias: {
        ...(typeof config.resolve?.alias === 'object' && !Array.isArray(config.resolve.alias)
          ? config.resolve.alias
          : {}),
        '@macrox-pro/minis/router-tanstack': resolve(import.meta.dirname, '../../minis/src/navigation/tanstack.tsx'),
        '@macrox-pro/minis': resolve(import.meta.dirname, '../../minis/src/index.ts'),
      },
    }
    config.build ??= {}
    // The a11y addon loads axe-core as a single prebuilt module on demand.
    // Keep the standard Vite budget for every other chunk.
    config.build.chunkSizeWarningLimit = 700
    config.plugins.push({
      name: 'storybook-chunk-budgets',
      apply: 'build',
      generateBundle(_, bundle) {
        for (const chunk of Object.values(bundle)) {
          if (chunk.type !== 'chunk') continue
          const axeOnly = chunk.moduleIds.length === 1 && chunk.moduleIds[0]?.endsWith('/axe-core/axe.js')
          const limit = axeOnly ? 700 : 500
          const size = Buffer.byteLength(chunk.code) / 1000
          if (size > limit) this.error(`${chunk.fileName} exceeds ${limit} kB (${size.toFixed(1)} kB)`)
        }
      },
    })
    config.build.rolldownOptions ??= {}
    const output = (config.build.rolldownOptions.output ??= {})
    if (!Array.isArray(output)) {
      output.codeSplitting = {
        includeDependenciesRecursively: false,
        groups: [
          { name: 'sb-preview', test: /\/storybook\/dist\/preview\//, maxSize: 450000 },
          { name: 'sb-components', test: /\/storybook\/dist\/components\// },
        ],
      }
    }
    return config
  },
})
