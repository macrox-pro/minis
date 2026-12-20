import type { Meta, StoryObj } from '@storybook/react-vite'

import { AspectRatio } from './aspect-ratio'
import { Image } from './image'

const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#2563eb"/></svg>',
  )

const meta: Meta<typeof AspectRatio> = {
  title: 'Display/AspectRatio',
  component: AspectRatio,
}

export default meta

type Story = StoryObj<typeof AspectRatio>

export const Default: Story = {
  args: {
    ratio: 16 / 9,
    className: 'max-w-sm',
    children: <Image alt="Photo" src={PHOTO} />,
  },
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
