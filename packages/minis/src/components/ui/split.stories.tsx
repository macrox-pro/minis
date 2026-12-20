import type { Meta, StoryObj } from '@storybook/react-vite'

import { Cell } from './cell'
import { Split } from './split'
import { Text } from './text'
import { Title } from './title'

const menu = (
  <nav aria-label="Menu">
    <Cell selected onClick={() => undefined}>
      Inbox
    </Cell>
    <Cell onClick={() => undefined}>Archive</Cell>
    <Cell onClick={() => undefined}>Settings</Cell>
  </nav>
)

const content = (
  <div className="flex flex-col gap-2 p-4">
    <Title>Inbox</Title>
    <Text>The menu stays on the left from the desktop width. Content fills the rest.</Text>
  </div>
)

const meta: Meta<typeof Split> = {
  title: 'Layout/Split',
  component: Split,
}

export default meta

type Story = StoryObj<typeof Split>

export const Default: Story = {
  render: (args) => (
    <Split
      {...args}
      className="min-h-80 overflow-hidden rounded-surface border border-border"
      menu={menu}
      content={content}
    />
  ),
}

export const CustomClass: Story = {
  args: { className: 'text-muted-foreground', menu: 'Menu', content: 'Content' },
}
