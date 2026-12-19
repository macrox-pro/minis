import type { Meta, StoryObj } from '@storybook/react-vite'

import { Image } from './image'

const meta: Meta<typeof Image> = {
  title: 'Display/Image',
  component: Image,
  args: { alt: 'Photo' },
}

export default meta

type Story = StoryObj<typeof Image>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const Rounded: Story = { args: { shape: 'rounded' } }

export const Square: Story = { args: { shape: 'square' } }

export const Circular: Story = { args: { shape: 'circular' } }
