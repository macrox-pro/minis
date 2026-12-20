import type { Meta, StoryObj } from '@storybook/react-vite'

import { Badge } from './badge'

const meta: Meta<typeof Badge> = {
  title: 'Display/Badge',
  component: Badge,
  args: { children: 3 },
}

export default meta

type Story = StoryObj<typeof Badge>

export const Default: Story = {}

export const Overflow: Story = { args: { children: 120, max: 99 } }

export const Destructive: Story = { args: { variant: 'destructive', children: 8 } }

export const Secondary: Story = { args: { variant: 'secondary', children: 'New' } }

export const Dot: Story = { args: { type: 'dot', 'aria-label': 'Unread' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }
