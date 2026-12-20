import type { Meta, StoryObj } from '@storybook/react-vite'

import { Step } from './step'

const meta: Meta<typeof Step> = {
  title: 'Feedback/Step',
  component: Step,
  args: { count: 4, progress: 2 },
}

export default meta

type Story = StoryObj<typeof Step>

export const Default: Story = {}

export const Complete: Story = { args: { progress: 4 } }

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
