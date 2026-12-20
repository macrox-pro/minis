import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Empty } from './empty'

const meta: Meta<typeof Empty> = {
  title: 'Feedback/Empty',
  component: Empty,
}

export default meta

type Story = StoryObj<typeof Empty>

export const Default: Story = {
  args: {
    title: 'Nothing here',
    description: 'New items will show up in this list.',
    action: <Button size="sm">Refresh</Button>,
  },
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
