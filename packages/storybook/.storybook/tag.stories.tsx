import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconTag } from '@tabler/icons-react'

import { Tag } from '@macrox-pro/minis'

const meta: Meta<typeof Tag> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tag is a compact chip with control heights and optional before and after slots; the adorned gap follows the size.',
      },
    },
  },
  title: 'Display/Tag',
  component: Tag,
  args: { children: 'News' },
}

export default meta

type Story = StoryObj<typeof Tag>

export const Default: Story = {}

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Before: Story = {
  args: { before: <IconTag aria-hidden="true" />, children: 'News' },
}
