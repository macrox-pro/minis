import type { Meta, StoryObj } from '@storybook/react-vite'

import { Breadcrumbs } from './breadcrumbs'

const meta: Meta<typeof Breadcrumbs> = {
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

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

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
