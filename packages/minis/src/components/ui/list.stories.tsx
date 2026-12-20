import type { Meta, StoryObj } from '@storybook/react-vite'

import { Cell } from './cell'
import { List } from './list'

const meta: Meta<typeof List> = {
  title: 'Collections/List',
  component: List,
}

export default meta

type Story = StoryObj<typeof List>

export const Default: Story = {
  render: (args) => (
    <List {...args}>
      <li>
        <Cell>Inbox</Cell>
      </li>
      <li>
        <Cell>Archive</Cell>
      </li>
    </List>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
