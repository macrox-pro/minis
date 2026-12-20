import type { Meta, StoryObj } from '@storybook/react-vite'

import { Empty } from './empty'

const meta: Meta<typeof Empty> = {
  title: 'Feedback/Empty',
  component: Empty,
}

export default meta

type Story = StoryObj<typeof Empty>

export const Default: Story = {
  render: (args) => (
    <Empty {...args}>
      <p>Nothing here</p>
    </Empty>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
