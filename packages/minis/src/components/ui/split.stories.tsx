import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Cell } from './cell'
import { Split } from './split'
import { Text } from './text'
import { Title } from './title'

const items = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'archive', label: 'Archive' },
  { value: 'settings', label: 'Settings' },
] as const

const meta: Meta<typeof Split> = {
  title: 'Layout/Split',
  component: Split,
}

export default meta

type Story = StoryObj<typeof Split>

export const Default: Story = {
  render: function SplitStory(args) {
    const [value, setValue] = useState<(typeof items)[number]['value']>('inbox')
    const current = items.find((item) => item.value === value) ?? items[0]
    return (
      <Split
        {...args}
        className="min-h-80 overflow-hidden rounded-surface border border-border"
        menu={
          <nav aria-label="Menu">
            {items.map((item) => (
              <Cell key={item.value} selected={item.value === value} onClick={() => setValue(item.value)}>
                {item.label}
              </Cell>
            ))}
          </nav>
        }
        content={
          <div className="flex flex-col gap-2 p-4">
            <Title>{current.label}</Title>
            <Text>The menu stays on the left from the desktop width. Content fills the rest.</Text>
          </div>
        }
      />
    )
  },
}

export const CustomClass: Story = {
  args: { className: 'text-muted-foreground', menu: 'Menu', content: 'Content' },
}
