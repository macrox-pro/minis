import type { Meta, StoryObj } from '@storybook/react-vite'

import { Empty } from './empty'

const meta: Meta<typeof Empty> = {
  title: 'Feedback/Empty',
  component: Empty,
  args: { children: 'Nothing here' },
}

export default meta

type Story = StoryObj<typeof Empty>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
