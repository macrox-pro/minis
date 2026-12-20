import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Cell } from './cell'

function CellDemo() {
  const [selected, setSelected] = useState(false)
  return (
    <Cell subtitle="Tap to select" selected={selected} onClick={() => setSelected((value) => !value)}>
      Inbox
    </Cell>
  )
}

const meta: Meta<typeof CellDemo> = {
  title: 'Collections/Cell',
  component: CellDemo,
}

export default meta

type Story = StoryObj<typeof CellDemo>

export const Default: Story = {}
