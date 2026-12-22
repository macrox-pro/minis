import type { Meta, StoryObj } from '@storybook/react-vite'

import { Image } from './image'

const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#2563eb"/><circle cx="220" cy="70" r="36" fill="#ffffff"/></svg>',
  )

const meta: Meta<typeof Image> = {
  parameters: {
    docs: {
      description: {
        component:
          'Image locks one of four shapes, rectangular, rounded, square, or circle, with cover fit and renders a native img element.',
      },
    },
  },
  title: 'Display/Image',
  component: Image,
  args: { alt: 'Photo', src: PHOTO, width: 240, height: 135 },
}

export default meta

type Story = StoryObj<typeof Image>

export const Default: Story = {}

export const Rounded: Story = { args: { shape: 'rounded' } }

export const Square: Story = { args: { shape: 'square', width: 160, height: 160 } }

export const Circular: Story = { args: { shape: 'circular', width: 160, height: 160 } }

export const FitCover: Story = { args: { fit: 'cover', shape: 'square', width: 160, height: 160 } }

export const FitContain: Story = { args: { fit: 'contain', shape: 'square', width: 160, height: 160 } }
