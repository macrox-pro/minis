import type { Meta, StoryObj } from '@storybook/react-vite'

import { Timeline } from './timeline'

const meta: Meta<typeof Timeline> = {
  title: 'Collections/Timeline',
  component: Timeline,
}

export default meta

type Story = StoryObj<typeof Timeline>

export const Default: Story = {
  render: (args) => (
    <Timeline {...args}>
      <li>Order placed</li>
      <li>Packed</li>
      <li>Shipped</li>
    </Timeline>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
