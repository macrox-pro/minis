import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar } from './avatar'

const meta: Meta<typeof Avatar> = {
  title: 'Display/Avatar',
  component: Avatar,
  args: { children: 'AG' },
}

export default meta

type Story = StoryObj<typeof Avatar>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Square: Story = { args: { shape: 'square' } }
