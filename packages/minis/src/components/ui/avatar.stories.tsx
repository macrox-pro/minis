import type { Meta, StoryObj } from '@storybook/react-vite'

import { Avatar } from './avatar'

const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#2563eb"/></svg>',
  )

const meta: Meta<typeof Avatar> = {
  title: 'Display/Avatar',
  component: Avatar,
  args: { fallback: 'AG' },
}

export default meta

type Story = StoryObj<typeof Avatar>

export const Default: Story = {}

export const Image: Story = { args: { src: PHOTO, alt: 'Profile' } }

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Square: Story = { args: { shape: 'square' } }
