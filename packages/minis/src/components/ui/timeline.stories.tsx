import type { Meta, StoryObj } from '@storybook/react-vite'

import { Timeline } from './timeline'

const meta: Meta<typeof Timeline> = {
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

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
