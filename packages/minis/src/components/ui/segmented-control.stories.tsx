import type { Meta, StoryObj } from '@storybook/react-vite'

import { SegmentedControl } from './segmented-control'

const meta: Meta<typeof SegmentedControl> = {
  title: 'Navigation/SegmentedControl',
  component: SegmentedControl,
}

export default meta

type Story = StoryObj<typeof SegmentedControl>

export const Default: Story = {
  render: (args) => (
    <SegmentedControl {...args}>
      <button type="button" aria-pressed="true">
        Day
      </button>
      <button type="button" aria-pressed="false">
        Week
      </button>
      <button type="button" aria-pressed="false">
        Month
      </button>
    </SegmentedControl>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
