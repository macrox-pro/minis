import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { defineMain } from '@storybook/react-vite/node'
import { storySource } from '../src/story-source.ts'

export default defineMain({
  stories: ['./*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  staticDirs: [{ from: resolve(import.meta.dirname, '../../../assets/brand'), to: '/' }],
  // The sidebar follows the locked catalog order; titles outside the order
  // sort alphabetically through the `*` wildcard.
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'Foundation',
        'Typography',
        [
          'Overview',
          'LargeTitle',
          'Title',
          'Headline',
          'Subheadline',
          'Text',
          'Caption',
          'Prose',
          'ProseList',
          'Blockquote',
          'Code',
          '*',
        ],
        'Actions',
        ['Button', 'IconButton', 'ButtonGroup', '*'],
        'Forms',
        [
          'Input',
          'Textarea',
          'Checkbox',
          'Radio',
          'Switch',
          'NativeSelect',
          'Select',
          'MultiSelect',
          'ColorPicker',
          'Slider',
          'Field',
          'Label',
          'Form',
          'PinInput',
          'CalendarStrip',
          'Calendar',
          'CalendarRange',
          'DatePicker',
          'DateInput',
          'TimeInput',
          'TimePicker',
          '*',
        ],
        'Collections',
        ['List', 'Cell', 'TreeView', 'Section', 'Accordion', 'Timeline', 'Steps', '*'],
        'Display',
        [
          'Avatar',
          'AvatarStack',
          'Image',
          'AspectRatio',
          'Badge',
          'Tag',
          'Surface',
          'Card',
          'Divider',
          'Banner',
          'Table',
          '*',
        ],
        'Feedback',
        ['Spinner', 'Progress', 'CircularProgress', 'Skeleton', 'Snackbar', 'Placeholder', '*'],
        'Overlays',
        ['Modal', 'Sheet', 'ActionSheet', 'Popover', 'Tooltip', 'Dropdown', '*'],
        'Navigation',
        ['Tabs', 'Tabbar', 'SegmentedControl', 'Breadcrumbs', 'Pagination', 'Link', '*'],
        'Layout',
        ['Stack', 'FixedBar', 'NavBar', 'Split', '*'],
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
    config.plugins = [storySource, ...(config.plugins ?? []), tailwindcss()]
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
