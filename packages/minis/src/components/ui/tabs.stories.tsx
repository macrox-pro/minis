import type { Meta, StoryObj } from '@storybook/react-vite'

import { Tabs } from './tabs'

const meta: Meta<typeof Tabs> = {
  title: 'Navigation/Tabs',
  component: Tabs,
  args: { children: 'Tabs' },
}

export default meta

type Story = StoryObj<typeof Tabs>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
