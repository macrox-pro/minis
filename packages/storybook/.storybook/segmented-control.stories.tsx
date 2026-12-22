import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCalendar, IconLayoutGrid, IconSun } from '@tabler/icons-react'

import { SegmentedControl } from '@macrox-pro/minis'

const meta: Meta<typeof SegmentedControl> = {
  parameters: {
    docs: {
      description: {
        component:
          'SegmentedControl is a native radio group wearing the segmented look: one visually hidden radio per item, id and ref on the first radio, arrow-key selection through the shared roving handler, and `onValueChange` reporting the value.',
      },
    },
  },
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

export const WithIcons: Story = {
  args: {
    defaultValue: 'day',
    items: [
      { value: 'day', label: 'Day', icon: <IconSun aria-hidden="true" /> },
      { value: 'week', label: 'Week', icon: <IconCalendar aria-hidden="true" /> },
      { value: 'month', label: 'Month', icon: <IconLayoutGrid aria-hidden="true" /> },
    ],
  },
}
