import type { Meta, StoryObj } from '@storybook/react-vite'

import { Blockquote } from './blockquote'

const meta: Meta<typeof Blockquote> = {
  title: 'Typography/Blockquote',
  component: Blockquote,
  args: {
    children: 'A short quotation that keeps the source readable.',
    cite: 'Catalog review',
  },
}

export default meta

type Story = StoryObj<typeof Blockquote>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
