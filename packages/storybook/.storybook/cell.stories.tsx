import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { IconChevronRight, IconInbox } from '@tabler/icons-react'

import { Cell } from '@macrox-pro/minis'

function CellDemo() {
  const [selected, setSelected] = useState(false)
  return (
    <Cell subtitle="Tap to select" selected={selected} onClick={() => setSelected((value) => !value)}>
      Inbox
    </Cell>
  )
}

const meta: Meta<typeof Cell> = {
  parameters: {
    docs: {
      description: {
        component:
          'Cell is one row of a List: leading and trailing slots, an optional subtitle, and selected or pressed states.',
      },
    },
  },
  title: 'Collections/Cell',
  component: Cell,
}

export default meta

type Story = StoryObj<typeof Cell>

export const Default: Story = {
  render: () => <CellDemo />,
}

export const WithIcons: Story = {
  render: () => (
    <Cell
      subtitle="Unread"
      before={<IconInbox aria-hidden="true" className="size-icon-md" />}
      after={<IconChevronRight aria-hidden="true" className="size-icon-md" />}
    >
      Inbox
    </Cell>
  ),
}
