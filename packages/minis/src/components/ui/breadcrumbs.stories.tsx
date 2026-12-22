import type { Meta, StoryObj } from '@storybook/react-vite'

import { Breadcrumbs } from './breadcrumbs'

const meta: Meta<typeof Breadcrumbs> = {
  parameters: {
    docs: {
      description: {
        component:
          'Breadcrumbs renders a trail of caller rows separated by the locked separator. The root is a nav with an aria-label, and the rows are list items.',
      },
    },
  },
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
}

export default meta

type Story = StoryObj<typeof Breadcrumbs>

export const Default: Story = {
  args: {
    items: [{ label: 'Home', href: '#home' }, { label: 'Docs', href: '#docs' }, { label: 'Catalog' }],
  },
}

export const Chevron: Story = {
  args: {
    divider: 'chevron',
    items: [{ label: 'Home', href: '#home' }, { label: 'Docs', href: '#docs' }, { label: 'Catalog' }],
  },
}

export const Collapsed: Story = {
  args: {
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Docs', href: '#docs' },
      { label: 'Guides', href: '#guides' },
      { label: 'Catalog', href: '#catalog' },
      { label: 'Button' },
    ],
  },
}
