import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconArchive, IconChevronRight, IconInbox, IconSettings, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { Badge, Cell, List } from '@macrox-pro/minis'

/**
 * List adds no surface of its own: it is a bare `ul` with a gap. The rounded
 * surface below is the story canvas, so the rows read the way they do inside a
 * Section or a Card.
 */
function Canvas({ children }: { children: ReactNode }) {
  return <div className="max-w-sm rounded-surface bg-surface p-space-2">{children}</div>
}

function SelectableList() {
  const [selected, setSelected] = useState('inbox')
  return (
    <Canvas>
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
    </Canvas>
  )
}

const meta: Meta<typeof List> = {
  parameters: {
    docs: {
      description: {
        component:
          'List is the Collections row container: a vertical `ul` with a gap. The caller composes Cells inside its `li` items, so a List can mix plain, pressable, and selected rows.',
      },
    },
  },
  title: 'Collections/List',
  component: List,
}

export default meta

type Story = StoryObj<typeof List>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  render: () => <SelectableList />,
  parameters: desc(
    'Two pressable Cells. Press a row to select it: the selected row takes the secondary fill and reports `aria-pressed`.',
  ),
}

export const Static: Story = {
  render: () => (
    <Canvas>
      <List>
        <li>
          <Cell>Storage</Cell>
        </li>
        <li>
          <Cell>Devices</Cell>
        </li>
        <li>
          <Cell>Language</Cell>
        </li>
      </List>
    </Canvas>
  ),
  parameters: desc('Cells without `onClick` are plain rows: no button role, no tab stop, no press feedback.'),
}

function IconList() {
  const [selected, setSelected] = useState('inbox')
  return (
    <Canvas>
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
    </Canvas>
  )
}

export const WithIcons: Story = {
  render: () => <IconList />,
  parameters: desc(
    'The `before` slot of each Cell carries a leading icon; the slot never shrinks, so the titles stay aligned.',
  ),
}

export const WithDetails: Story = {
  render: () => (
    <Canvas>
      <List>
        <li>
          <Cell subtitle="3 unread" before={<IconInbox aria-hidden="true" className="size-icon-md" />}>
            Inbox
          </Cell>
        </li>
        <li>
          <Cell subtitle="Moved, spam, drafts" before={<IconArchive aria-hidden="true" className="size-icon-md" />}>
            Folders
          </Cell>
        </li>
        <li>
          <Cell before={<IconTrash aria-hidden="true" className="size-icon-md" />} after={<Badge max={99}>120</Badge>}>
            Deleted
          </Cell>
        </li>
      </List>
    </Canvas>
  ),
  parameters: desc(
    'Subtitles and trailing slots in one list: a muted caption under two titles and a clamped count Badge after the third row.',
  ),
}

export const Mixed: Story = {
  render: () => (
    <Canvas>
      <List>
        <li>
          <Cell>Account</Cell>
        </li>
        <li>
          <Cell subtitle="ada@example" before={<IconSettings aria-hidden="true" className="size-icon-md" />} selected>
            Profile
          </Cell>
        </li>
        <li>
          <Cell
            before={<IconArchive aria-hidden="true" className="size-icon-md" />}
            after={<IconChevronRight aria-hidden="true" className="size-icon-md" />}
          >
            Archive
          </Cell>
        </li>
      </List>
    </Canvas>
  ),
  parameters: desc(
    'One list can mix row kinds: a plain static row, a selected row with a leading icon and a subtitle, and a row with a leading icon and a trailing chevron.',
  ),
}
