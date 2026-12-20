import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Cell } from './cell'
import { List } from './list'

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
