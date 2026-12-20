import type { Meta, StoryObj } from '@storybook/react-vite'

import { Tabs } from './tabs'

const meta: Meta<typeof Tabs> = {
  title: 'Navigation/Tabs',
  component: Tabs,
}

export default meta

type Story = StoryObj<typeof Tabs>

export const Default: Story = {
  render: (args) => (
    <Tabs {...args} role="tablist">
      <button type="button" role="tab" aria-selected="true">
        Overview
      </button>
      <button type="button" role="tab" aria-selected="false">
        Activity
      </button>
    </Tabs>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
