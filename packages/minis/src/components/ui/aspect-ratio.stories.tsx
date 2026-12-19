import type { Meta, StoryObj } from '@storybook/react-vite'

import { AspectRatio } from './aspect-ratio'

const meta: Meta<typeof AspectRatio> = {
  title: 'Display/AspectRatio',
  component: AspectRatio,
  args: { children: 'Media' },
}

export default meta

type Story = StoryObj<typeof AspectRatio>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
