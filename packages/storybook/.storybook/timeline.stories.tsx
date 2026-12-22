import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCheck } from '@tabler/icons-react'

import { Timeline } from '@macrox-pro/minis'

const meta: Meta<typeof Timeline> = {
  parameters: {
    docs: {
      description: {
        component: 'Timeline is a vertical event rail with markers, connectors, and optional timestamps.',
      },
    },
  },
  title: 'Collections/Timeline',
  component: Timeline,
}

export default meta

type Story = StoryObj<typeof Timeline>

export const Default: Story = {
  args: {
    items: [
      { time: '09:00', title: 'Order placed', description: 'Payment confirmed' },
      { time: '11:20', title: 'Packed', description: 'Warehouse' },
      { time: '18:05', title: 'Shipped', description: 'Carrier pickup' },
    ],
  },
}

export const LongText: Story = {
  args: {
    items: [
      {
        time: '09:00',
        title: 'Order placed with a long title that wraps onto the next line when the column is narrow',
        description:
          'Payment confirmed. The packing note asks the warehouse to include a gift receipt, a spare cable, and a printed return label so the recipient can send unused items back without calling support.',
      },
      { time: '11:20', title: 'Packed', description: 'Warehouse' },
      { time: '18:05', title: 'Shipped', description: 'Carrier pickup' },
    ],
  },
}

export const Icons: Story = {
  args: {
    items: [
      {
        time: '09:00',
        title: 'Order placed',
        description: 'Payment confirmed',
        icon: <IconCheck aria-hidden="true" />,
      },
      { time: '11:20', title: 'Packed', description: 'Warehouse', icon: <IconCheck aria-hidden="true" /> },
      { time: '18:05', title: 'Shipped', description: 'Carrier pickup' },
    ],
  },
}
