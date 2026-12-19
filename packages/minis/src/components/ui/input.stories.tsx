import type { Meta, StoryObj } from '@storybook/react-vite'

import { Input } from './input'

const meta: Meta<typeof Input> = {
  title: 'Forms/Input',
  component: Input,
  args: { 'aria-label': 'Input' },
}

export default meta

type Story = StoryObj<typeof Input>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }
