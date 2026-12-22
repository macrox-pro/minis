import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { defineMain } from '@storybook/react-vite/node'

export default defineMain({
  stories: ['../../minis/src/**/*.stories.@(ts|tsx)', './*.stories.@(ts|tsx)'],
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
  // Storybook 11 default `docgenServer` requires TypeScript 7.1+.
  // While on TypeScript 7.0.x, use the official `react-docgen` fallback (see ADR 0002).
  features: {
    docgenServer: false,
  },
  typescript: {
    reactDocgen: 'react-docgen',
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
    return config
  },
})
