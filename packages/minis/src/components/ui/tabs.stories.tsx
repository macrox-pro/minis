import type { Meta, StoryObj } from '@storybook/react-vite'

import { Tabs } from './tabs'

const meta: Meta<typeof Tabs> = {
  title: 'Navigation/Tabs',
  component: Tabs,
}

export default meta

type Story = StoryObj<typeof Tabs>

export const Default: Story = {
  args: {
    defaultValue: 'overview',
    items: [
      { value: 'overview', label: 'Overview', content: 'Overview panel. Use arrow keys to move.' },
      { value: 'activity', label: 'Activity', content: 'Activity panel.' },
    ],
  },
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
