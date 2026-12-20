import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Badge } from './badge'
import { FixedBar } from './fixed-bar'
import { Tabbar } from './tabbar'
import { Text } from './text'
import { Title } from './title'

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

const items = [
  { value: 'home', label: 'Home', icon: <Icon d="M4 10.5 12 4l8 6.5V20H4z" /> },
  {
    value: 'inbox',
    label: 'Inbox',
    icon: <Icon d="M4 6h16v12H4z" />,
    badge: (
      <Badge mode="prominent" size="sm">
        2
      </Badge>
    ),
  },
  { value: 'profile', label: 'Profile', icon: <Icon d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-7 8a7 7 0 0 1 14 0" /> },
]

const meta: Meta<typeof Tabbar> = {
  title: 'Navigation/Tabbar',
  component: Tabbar,
}

export default meta

type Story = StoryObj<typeof Tabbar>

export const Default: Story = {
  render: function TabbarStory() {
    const [value, setValue] = useState('home')
    const current = items.find((item) => item.value === value)
    return (
      <div className="mx-auto flex h-80 w-full max-w-sm flex-col overflow-hidden rounded-surface border border-border">
        <div className="flex flex-1 flex-col gap-2 p-4">
          <Title>{current?.label}</Title>
          <Text>Switch the top-level section from the bottom tabs.</Text>
        </div>
        <Tabbar items={items} value={value} onValueChange={setValue} />
      </div>
    )
  },
}

export const Pinned: Story = {
  render: function PinnedTabbar() {
    const [value, setValue] = useState('inbox')
    return (
      <div className="mx-auto flex h-80 w-full max-w-sm flex-col overflow-auto rounded-surface border border-border">
        <div className="flex-1 p-4">
          <Title>{items.find((item) => item.value === value)?.label}</Title>
          <Text>FixedBar keeps the tab bar at the bottom of the frame.</Text>
        </div>
        <FixedBar filled={false}>
          <Tabbar items={items} value={value} onValueChange={setValue} />
        </FixedBar>
      </div>
    )
  },
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
