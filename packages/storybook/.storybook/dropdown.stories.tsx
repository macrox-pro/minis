import { IconArchive, IconCopy, IconPencil, IconTrash } from '@tabler/icons-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button, Dropdown } from '@macrox-pro/minis'
import { desc } from '../src/story'

const items = [
  { id: 'rename', label: 'Rename', icon: <IconPencil size={16} stroke={1.75} /> },
  { id: 'duplicate', label: 'Duplicate', icon: <IconCopy size={16} stroke={1.75} /> },
  { id: 'archive', label: 'Archive', icon: <IconArchive size={16} stroke={1.75} />, disabled: true },
  { id: 'delete', label: 'Delete', icon: <IconTrash size={16} stroke={1.75} /> },
]

const nestedItems = [
  {
    id: 'file',
    label: 'File',
    items: [
      {
        id: 'export',
        label: 'Export',
        items: [
          { id: 'download-pdf', label: 'Download PDF' },
          { id: 'download-csv', label: 'Download CSV' },
        ],
      },
      { id: 'rename-file', label: 'Rename file' },
    ],
  },
  {
    id: 'share',
    label: 'Share',
    items: [
      { id: 'copy-link', label: 'Copy link' },
      { id: 'share-email', label: 'Send by email' },
    ],
  },
  {
    id: 'unavailable',
    label: 'Unavailable actions',
    disabled: true,
    items: [{ id: 'blocked', label: 'Blocked action' }],
  },
]

const meta: Meta<typeof Dropdown> = {
  title: 'Overlays/Dropdown',
  component: Dropdown,
  parameters: {
    docs: {
      description: {
        component:
          'Dropdown is an anchored action menu with menu-button semantics. Commands can include caller-provided icons and disabled items remain keyboard-focusable but cannot run.',
      },
    },
  },
  argTypes: {
    trigger: { control: false },
    items: { control: false },
    onAction: { control: false },
    placement: { control: 'select' },
    disabled: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof Dropdown>

export const Commands: Story = {
  render: function CommandsStory() {
    const [lastAction, setLastAction] = useState('')
    return (
      <div className="w-64">
        <Dropdown
          trigger={
            <Button type="button" variant="outline">
              File actions
            </Button>
          }
          items={items}
          onAction={setLastAction}
        />
        <p aria-live="polite" className="mt-space-2 text-size-caption-1 leading-caption-1 text-muted-foreground">
          {lastAction ? `Last action: ${lastAction}` : 'Choose a command.'}
        </p>
      </div>
    )
  },
  parameters: desc(
    'Open with the trigger or ArrowDown. Arrow keys, Home, End and typeahead navigate all commands, including the disabled Archive item.',
  ),
}

export const Controlled: Story = {
  render: function ControlledDropdownStory() {
    const [open, setOpen] = useState(false)
    const [lastAction, setLastAction] = useState('')
    return (
      <div className="w-64">
        <Dropdown
          trigger={
            <Button type="button" variant="secondary">
              More actions
            </Button>
          }
          items={items}
          open={open}
          onOpenChange={setOpen}
          onAction={setLastAction}
        />
        <p aria-live="polite" className="mt-space-2 text-size-caption-1 leading-caption-1 text-muted-foreground">
          {`Menu ${open ? 'open' : 'closed'}${lastAction ? ` · last action: ${lastAction}` : ''}`}
        </p>
      </div>
    )
  },
  parameters: desc(
    'The parent owns the open state through `open` and `onOpenChange`. Command activation reports the item id and asks the parent to close.',
  ),
}

export const Blocked: Story = {
  args: {
    trigger: (
      <Button type="button" variant="outline">
        File actions
      </Button>
    ),
    items,
    onAction: () => {},
    disabled: true,
  },
  parameters: desc('A disabled Dropdown keeps its trigger visibly disabled and ignores requests to open.'),
}

export const Nested: Story = {
  render: function NestedDropdownStory() {
    const [lastAction, setLastAction] = useState('')
    return (
      <div className="w-72">
        <Dropdown
          trigger={
            <Button type="button" variant="outline">
              File actions
            </Button>
          }
          items={nestedItems}
          onAction={setLastAction}
        />
        <p aria-live="polite" className="mt-space-2 text-size-caption-1 leading-caption-1 text-muted-foreground">
          {lastAction ? `Last action: ${lastAction}` : 'Open File → Export to reach a third level.'}
        </p>
      </div>
    )
  },
  parameters: desc(
    'Desktop menus cascade on hover or click. Use ArrowDown/ArrowUp, Enter/Space or the forward arrow to open a branch; the reverse arrow, Escape and host Back return one level. Disabled and empty branches stay inert.',
  ),
}

export const MobileDrilldown: Story = {
  render: function MobileDrilldownStory() {
    const [lastAction, setLastAction] = useState('')
    return (
      <div className="w-full max-w-72">
        <Dropdown
          trigger={
            <Button type="button" variant="outline">
              File actions
            </Button>
          }
          items={nestedItems}
          onAction={setLastAction}
        />
        <p aria-live="polite" className="mt-space-2 text-size-caption-1 leading-caption-1 text-muted-foreground">
          {lastAction ? `Last action: ${lastAction}` : 'At narrow widths, open File then use Back to return.'}
        </p>
      </div>
    )
  },
  parameters: desc(
    'Below 48rem, touch and pen input use one menu panel with drill-down. Each level is named, and Back, Escape or host Back returns focus to the branch that opened it. Resize the preview below 48rem to inspect the touch-sized layout.',
  ),
}
