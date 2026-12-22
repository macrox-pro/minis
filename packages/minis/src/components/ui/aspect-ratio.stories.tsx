import type { Meta, StoryObj } from '@storybook/react-vite'

import { AspectRatio } from './aspect-ratio'
import { Image } from './image'

const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#2563eb"/></svg>',
  )

const meta: Meta<typeof AspectRatio> = {
  parameters: {
    docs: {
      description: {
        component:
          'AspectRatio locks its child to a fixed width/height ratio and covers it. The wrapper is a div with data-slot aspect-ratio, and the `ratio` prop takes any positive number.',
      },
    },
  },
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
