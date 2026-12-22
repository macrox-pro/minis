import type { Meta, StoryObj } from '@storybook/react-vite'

import { Progress } from './progress'

const meta: Meta<typeof Progress> = {
  parameters: {
    docs: {
      description: {
        component: 'Progress renders a determinate bar with a value and optional step markers.',
      },
    },
  },
  title: 'Feedback/Progress',
  component: Progress,
  args: { 'aria-label': 'Upload', value: 40, max: 100 },
}

export default meta

type Story = StoryObj<typeof Progress>

export const Default: Story = {}

export const Complete: Story = { args: { value: 100 } }

export const CompleteColor: Story = { args: { value: 100, color: '#15803d' } }

export const Segmented: Story = {
  args: { variant: 'steps', value: 2, max: 4, 'aria-label': 'Checkout' },
}

export const SegmentedComplete: Story = {
  args: { variant: 'steps', value: 4, max: 4, 'aria-label': 'Checkout' },
}
