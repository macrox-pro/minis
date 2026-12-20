import type { Meta, StoryObj } from '@storybook/react-vite'

import { Input } from './input'

const meta: Meta<typeof Input> = {
  title: 'Forms/Input',
  component: Input,
  args: { 'aria-label': 'Email', placeholder: 'Email', name: 'email' },
}

export default meta

type Story = StoryObj<typeof Input>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Disabled: Story = { args: { disabled: true, defaultValue: 'ada@example.com' } }
