import type { Meta, StoryObj } from '@storybook/react-vite'

import { SegmentedControl } from './segmented-control'

const meta: Meta<typeof SegmentedControl> = {
  title: 'Navigation/SegmentedControl',
  component: SegmentedControl,
  args: { children: 'One' },
}

export default meta

type Story = StoryObj<typeof SegmentedControl>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
