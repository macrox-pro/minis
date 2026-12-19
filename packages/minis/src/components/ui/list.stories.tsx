import type { Meta, StoryObj } from '@storybook/react-vite'

import { List } from './list'

const meta: Meta<typeof List> = {
  title: 'Collections/List',
  component: List,
  args: { children: 'Item' },
}

export default meta

type Story = StoryObj<typeof List>

export const Default: Story = {
  render: (args) => (
    <List {...args}>
      <li>Item</li>
    </List>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
