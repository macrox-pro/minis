import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconArchive, IconChevronRight, IconInbox, IconSettings } from '@tabler/icons-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { Avatar, Badge, Cell, List, Surface } from '@macrox-pro/minis'
import { portrait } from '../src/portrait'
import { desc } from '../src/story'

const PHOTO = portrait('#2563eb', '#7c3aed')

/**
 * Cell is a rounded row with no divider of its own. List already separates rows
 * with a gap. The padded Surface below is the story canvas, so a selected fill
 * keeps the row radius inside a rounded container.
 */
function Canvas({ children }: { children: ReactNode }) {
  return <Surface className="max-w-sm border-0 p-space-2">{children}</Surface>
}

const meta: Meta<typeof Cell> = {
  parameters: {
    docs: {
      description: {
        component:
          'Cell is one rounded row of a List: leading and trailing slots around the main copy, an optional subtitle, and selected, disabled or pressed states. The row has no divider; List separates rows with a gap. Passing `onClick` makes the row a pressable button. Selected keeps the control radius.',
      },
    },
  },
  title: 'Collections/Cell',
  component: Cell,
  argTypes: {
    before: { control: false },
    after: { control: false },
    onClick: { control: false },
    selected: { control: 'boolean' },
    disabled: { control: 'boolean' },
    subtitle: { control: 'text' },
    children: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof Cell>

export const Default: Story = {
  args: { children: 'Inbox', subtitle: 'Tap to select' },
  render: function DefaultCell({ onClick: _onClick, selected: _selected, ...args }) {
    const [selected, setSelected] = useState(false)
    return (
      <Canvas>
        <Cell {...args} selected={selected} onClick={() => setSelected((value) => !value)} />
      </Canvas>
    )
  },
  parameters: desc(
    'A pressable row: `onClick` turns the Cell into a button with hover, pressed, and focus-ring styles. Press it to toggle the selected fill; Enter and Space work too.',
  ),
}

export const Static: Story = {
  args: { children: 'Inbox' },
  render: (args) => (
    <Canvas>
      <Cell {...args} />
    </Canvas>
  ),
  parameters: desc('Without `onClick` the Cell is a plain row: no button role, no tab stop, and no press feedback.'),
}

export const Selected: Story = {
  render: () => (
    <Canvas>
      <List>
        <li>
          <Cell selected onClick={() => {}}>
            Pressable and selected
          </Cell>
        </li>
        <li>
          <Cell selected>Static and selected</Cell>
        </li>
      </List>
    </Canvas>
  ),
  parameters: desc(
    '`selected` applies the secondary fill to any row and keeps the control radius. Only a pressable row also reports `aria-pressed="true"`; a static row keeps the fill without the attribute.',
  ),
}

export const WithSubtitle: Story = {
  args: { children: 'Inbox', subtitle: '3 unread' },
  render: (args) => (
    <Canvas>
      <Cell {...args} />
    </Canvas>
  ),
  parameters: desc('`subtitle` renders a muted caption under the title inside the same row.'),
}

export const WithIcons: Story = {
  render: () => (
    <Canvas>
      <List>
        <li>
          <Cell
            subtitle="Unread"
            before={<IconInbox aria-hidden="true" className="size-icon-md" />}
            after={<IconChevronRight aria-hidden="true" className="size-icon-md" />}
          >
            Inbox
          </Cell>
        </li>
        <li>
          <Cell subtitle="Small" before={<Avatar size="sm" fallback="AC" />}>
            Ada Chen
          </Cell>
        </li>
        <li>
          <Cell subtitle="Photo" before={<Avatar size="md" src={PHOTO} alt="" />}>
            Medium photo
          </Cell>
        </li>
        <li>
          <Cell subtitle="Initials" before={<Avatar size="md" fallback="MD" />}>
            Medium initials
          </Cell>
        </li>
        <li>
          <Cell subtitle="Large" before={<Avatar size="lg" fallback="LG" />}>
            Large avatar
          </Cell>
        </li>
      </List>
    </Canvas>
  ),
  parameters: desc(
    'Leading and trailing media stay centered at their own size: a 20px icon, a 24px small Avatar, a 40px medium Avatar with a photo or initials, and a 48px large Avatar. The 16px gap keeps title and subtitle aligned beside them.',
  ),
}

export const WithBadge: Story = {
  render: () => (
    <Canvas>
      <Cell before={<IconArchive aria-hidden="true" className="size-icon-md" />} after={<Badge max={99}>120</Badge>}>
        Archive
      </Cell>
    </Canvas>
  ),
  parameters: desc('The `after` slot takes any node: here a count Badge clamped to `99+`.'),
}

export const Disabled: Story = {
  render: () => (
    <Canvas>
      <List>
        <li>
          <Cell disabled>Static and disabled</Cell>
        </li>
        <li>
          <Cell disabled onClick={() => {}}>
            Pressable and disabled
          </Cell>
        </li>
        <li>
          <Cell disabled selected onClick={() => {}}>
            Selected and disabled
          </Cell>
        </li>
        <li>
          <Cell aria-disabled="true" onClick={() => {}}>
            aria-disabled and pressable
          </Cell>
        </li>
      </List>
    </Canvas>
  ),
  parameters: desc(
    'Disabled rows dim with the disabled opacity and expose `aria-disabled`. Static disabled rows keep no role or tab stop; pressable disabled rows keep their selected state but leave the tab order and ignore click, Enter and Space. Callers must disable nested controls separately.',
  ),
}

export const AllStates: Story = {
  render: () => (
    <Canvas>
      <List>
        <li>
          <Cell>Static</Cell>
        </li>
        <li>
          <Cell subtitle="Opens the folder" onClick={() => {}}>
            Pressable
          </Cell>
        </li>
        <li>
          <Cell subtitle="Opens the folder" selected onClick={() => {}}>
            Pressable and selected
          </Cell>
        </li>
        <li>
          <Cell
            before={<IconSettings aria-hidden="true" className="size-icon-md" />}
            after={<IconChevronRight aria-hidden="true" className="size-icon-md" />}
          >
            With icons
          </Cell>
        </li>
      </List>
    </Canvas>
  ),
  parameters: desc(
    'Every row state in one list: static, pressable, pressable and selected, and a static row with leading and trailing icons.',
  ),
}
