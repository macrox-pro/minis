import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { IconArchive, IconInbox } from '@tabler/icons-react'
import { Cell, List } from '@macrox-pro/minis'

function ListDemo() {
  const [selected, setSelected] = useState('inbox')
  return (
    <List>
      <li>
        <Cell selected={selected === 'inbox'} onClick={() => setSelected('inbox')}>
          Inbox
        </Cell>
      </li>
      <li>
        <Cell selected={selected === 'archive'} onClick={() => setSelected('archive')}>
          Archive
        </Cell>
      </li>
    </List>
  )
}

const meta: Meta<typeof ListDemo> = {
  title: 'Collections/List',
  component: ListDemo,
}

export default meta

type Story = StoryObj<typeof ListDemo>

export const Default: Story = {}

function ListIconsDemo() {
  const [selected, setSelected] = useState('inbox')
  return (
    <List>
      <li>
        <Cell
          selected={selected === 'inbox'}
          before={<IconInbox aria-hidden="true" className="size-icon-md" />}
          onClick={() => setSelected('inbox')}
        >
          Inbox
        </Cell>
      </li>
      <li>
        <Cell
          selected={selected === 'archive'}
          before={<IconArchive aria-hidden="true" className="size-icon-md" />}
          onClick={() => setSelected('archive')}
        >
          Archive
        </Cell>
      </li>
    </List>
  )
}

export const WithIcons: Story = {
  render: () => <ListIconsDemo />,
}
