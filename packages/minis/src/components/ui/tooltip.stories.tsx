import type { Meta, StoryObj } from '@storybook/react-vite'

import { Tooltip } from './tooltip'

const meta: Meta<typeof Tooltip> = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  args: { children: 'Tooltip' },
}

export default meta

type Story = StoryObj<typeof Tooltip>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
