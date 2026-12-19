import type { Meta, StoryObj } from '@storybook/react-vite'

import { Spinner } from './spinner'

const meta: Meta<typeof Spinner> = {
  title: 'Feedback/Spinner',
  component: Spinner,
  args: { children: 'Loading' },
}

export default meta

type Story = StoryObj<typeof Spinner>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }
