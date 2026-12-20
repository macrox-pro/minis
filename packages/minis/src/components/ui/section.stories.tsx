import type { Meta, StoryObj } from '@storybook/react-vite'

import { Cell } from './cell'
import { List } from './list'
import { Section } from './section'

const meta: Meta<typeof Section> = {
  title: 'Collections/Section',
  component: Section,
}

export default meta

type Story = StoryObj<typeof Section>

export const Default: Story = {
  args: {
    title: 'Mail',
    children: (
      <List>
        <li>
          <Cell>Inbox</Cell>
        </li>
        <li>
          <Cell>Archive</Cell>
        </li>
      </List>
    ),
  },
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
