import type { Meta, StoryObj } from '@storybook/react-vite'

import { SegmentedControl } from './segmented-control'

const meta: Meta<typeof SegmentedControl> = {
  title: 'Navigation/SegmentedControl',
  component: SegmentedControl,
}

export default meta

type Story = StoryObj<typeof SegmentedControl>

export const Default: Story = {
  args: {
    defaultValue: 'day',
    items: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
    ],
  },
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
