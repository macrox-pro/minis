import type { Meta, StoryObj } from '@storybook/react-vite'

import { Popover } from './popover'

const meta: Meta<typeof Popover> = {
  title: 'Overlays/Popover',
  component: Popover,
  args: { children: 'Popover' },
}

export default meta

type Story = StoryObj<typeof Popover>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
