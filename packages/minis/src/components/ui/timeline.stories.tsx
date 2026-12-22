import type { Meta, StoryObj } from '@storybook/react-vite'

import { Timeline } from './timeline'

const meta: Meta<typeof Timeline> = {
  title: 'Collections/Timeline',
  component: Timeline,
}

export default meta

type Story = StoryObj<typeof Timeline>

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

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
      { time: '09:00', title: 'Order placed', description: 'Payment confirmed', icon: <CheckIcon /> },
      { time: '11:20', title: 'Packed', description: 'Warehouse', icon: <CheckIcon /> },
      { time: '18:05', title: 'Shipped', description: 'Carrier pickup' },
    ],
  },
}
