import type { Meta, StoryObj } from '@storybook/react-vite'

import { Radio } from './radio'

const meta: Meta<typeof Radio> = {
  title: 'Forms/Radio',
  component: Radio,
  args: { 'aria-label': 'Radio' },
}

export default meta

type Story = StoryObj<typeof Radio>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }
