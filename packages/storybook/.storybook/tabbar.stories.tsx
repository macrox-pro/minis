import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconHome, IconInbox, IconUser } from '@tabler/icons-react'
import { useState } from 'react'

import { Badge, FixedBar, Tabbar, Text, Title } from '@macrox-pro/minis'

const items = [
  { value: 'home', label: 'Home', icon: <IconHome aria-hidden="true" /> },
  {
    value: 'inbox',
    label: 'Inbox',
    icon: <IconInbox aria-hidden="true" />,
    badge: (
      <Badge mode="prominent" size="sm">
        2
      </Badge>
    ),
  },
  { value: 'profile', label: 'Profile', icon: <IconUser aria-hidden="true" /> },
]

const meta: Meta<typeof Tabbar> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tabbar is the bottom navigation bar with icons, labels, badges, the bar shadow, and roving arrow-key selection reporting `onValueChange`.',
      },
    },
  },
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
