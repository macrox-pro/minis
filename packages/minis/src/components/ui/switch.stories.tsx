import type { Meta, StoryObj } from '@storybook/react-vite'

import { Switch } from './switch'

const meta: Meta<typeof Switch> = {
  title: 'Forms/Switch',
  component: Switch,
  args: { children: 'On' },
}

export default meta

type Story = StoryObj<typeof Switch>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }
