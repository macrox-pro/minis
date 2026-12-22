import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconTag } from '@tabler/icons-react'

import { Tag } from '@macrox-pro/minis'

const meta: Meta<typeof Tag> = {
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
