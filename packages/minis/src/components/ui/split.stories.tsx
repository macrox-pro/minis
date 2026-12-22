import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Cell } from './cell'
import { Split } from './split'
import { Tabbar } from './tabbar'
import { Text } from './text'
import { Title } from './title'

const items = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'archive', label: 'Archive' },
  { value: 'settings', label: 'Settings' },
] as const

const tabItems = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'archive', label: 'Archive' },
  { value: 'settings', label: 'Settings' },
]

const meta: Meta<typeof Split> = {
  parameters: {
    docs: {
      description: {
        component:
          'Split is the desktop menu-and-content layout: a fixed-width menu pane beside a flexible content pane that collapses under the width breakpoint. The `menu` prop renders the left pane and `children` the right one.',
      },
    },
  },
  title: 'Layout/Split',
  component: Split,
}

export default meta

type Story = StoryObj<typeof Split>

function MenuList({
  value,
  onValueChange,
}: {
  value: (typeof items)[number]['value']
  onValueChange: (value: (typeof items)[number]['value']) => void
}) {
  return (
    <nav aria-label="Menu">
      {items.map((item) => (
        <Cell key={item.value} selected={item.value === value} onClick={() => onValueChange(item.value)}>
          {item.label}
        </Cell>
      ))}
    </nav>
  )
}

export const Default: Story = {
  render: function SplitStory(args) {
    const [value, setValue] = useState<(typeof items)[number]['value']>('inbox')
    const current = items.find((item) => item.value === value) ?? items[0]
    return (
      <Split
        {...args}
        className="min-h-80 overflow-hidden rounded-surface border border-border"
        menu={<MenuList value={value} onValueChange={setValue} />}
        content={
          <div className="flex flex-col gap-2 p-4">
            <Title>{current.label}</Title>
            <Text>The menu stays on the start side from the desktop width. Content fills the rest.</Text>
          </div>
        }
      />
    )
  },
}

export const MenuEnd: Story = {
  args: { menuPosition: 'end' },
  render: function SplitEndStory(args) {
    const [value, setValue] = useState<(typeof items)[number]['value']>('inbox')
    const current = items.find((item) => item.value === value) ?? items[0]
    return (
      <Split
        {...args}
        menuPosition="end"
        className="min-h-80 overflow-hidden rounded-surface border border-border"
        menu={<MenuList value={value} onValueChange={setValue} />}
        content={
          <div className="flex flex-col gap-2 p-4">
            <Title>{current.label}</Title>
            <Text>menuPosition end places the menu on the end side from the desktop width.</Text>
          </div>
        }
      />
    )
  },
}

export const Narrow: Story = {
  render: function SplitNarrowStory() {
    const [value, setValue] = useState<(typeof items)[number]['value']>('inbox')
    const current = items.find((item) => item.value === value) ?? items[0]
    return (
      <div className="mx-auto w-full max-w-sm">
        <Split
          className="min-h-80 overflow-hidden rounded-surface border border-border"
          menu={
            <Tabbar
              items={tabItems}
              value={value}
              onValueChange={(next) => setValue(next as (typeof items)[number]['value'])}
            />
          }
          content={
            <div className="flex flex-col gap-2 p-4">
              <Title>{current.label}</Title>
              <Text>Below the md width the caller Tabbar sits at the bottom.</Text>
            </div>
          }
        />
      </div>
    )
  },
}
