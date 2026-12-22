import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconQuote } from '@tabler/icons-react'

import { Blockquote } from '@macrox-pro/minis'

const meta: Meta<typeof Blockquote> = {
  parameters: {
    docs: {
      description: {
        component:
          'Blockquote is a quoted block with an accent rail, an optional `cite` footer, and a quote icon slot.',
      },
    },
  },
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

export const WithIcon: Story = {
  args: {
    icon: <IconQuote aria-hidden="true" className="size-icon-sm" />,
    cite: 'Catalog review',
    children: 'A short quotation that keeps the source readable.',
  },
}
