import type { Meta, StoryObj } from '@storybook/react-vite'

import { Tag } from './tag'

const meta: Meta<typeof Tag> = {
  title: 'Display/Tag',
  component: Tag,
  args: { children: 'News' },
}

export default meta

type Story = StoryObj<typeof Tag>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }
