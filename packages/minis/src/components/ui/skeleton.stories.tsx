import type { Meta, StoryObj } from '@storybook/react-vite'

import { Skeleton } from './skeleton'

const meta: Meta<typeof Skeleton> = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  args: { children: 'Loading placeholder', className: 'w-48' },
}

export default meta

type Story = StoryObj<typeof Skeleton>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
