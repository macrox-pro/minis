import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconArchive, IconInbox, IconSettings } from '@tabler/icons-react'
import { Fragment, useState } from 'react'
import type { ReactNode } from 'react'

import { Cell, Divider, Split, Tabbar, Text, Title, List, useSplit } from '@macrox-pro/minis'

type Section = 'inbox' | 'archive' | 'settings'

const sections = [
  { value: 'inbox', label: 'Inbox', icon: <IconInbox aria-hidden="true" /> },
  { value: 'archive', label: 'Archive', icon: <IconArchive aria-hidden="true" /> },
  { value: 'settings', label: 'Settings', icon: <IconSettings aria-hidden="true" /> },
] satisfies { value: Section; label: string; icon: ReactNode }[]

/**
 * The section switch for both layouts. Split exposes its width mode through
 * `useSplit()`: from the desktop width the menu is a list of Cells with icons
 * and a Divider between rows, below it the same items turn into a Tabbar at
 * the bottom.
 */
function Menu({ value, onValueChange }: { value: Section; onValueChange: (value: Section) => void }) {
  const { narrow } = useSplit()

  if (narrow) {
    return (
      <Tabbar
        aria-label="Sections"
        className="border-t-0"
        items={sections}
        value={value}
        onValueChange={(next) => onValueChange(next as Section)}
      />
    )
  }

  return (
    <nav aria-label="Sections" className="flex flex-col p-space-2">
        <List>
            {sections.map((item, index) => (
                <Fragment key={item.value}>
                {index > 0 ? <Divider /> : null}
                <Cell
                    selected={item.value === value}
                    before={<span className="flex [&_svg]:size-icon-md">{item.icon}</span>}
                    onClick={() => onValueChange(item.value)}
                >
                    {item.label}
                </Cell>
                </Fragment>
            ))}
        </List>
    </nav>
  )
}

const exampleSource = `const [value, setValue] = useState('inbox')
const current = sections.find((item) => item.value === value)

return (
  <Split
    className="min-h-80 overflow-hidden rounded-surface border border-border"
    menu={<Menu value={value} onValueChange={setValue} />}
    content={
      <div className="flex flex-col gap-space-2 p-space-4">
        <Title>{current?.label}</Title>
        <Text>
          The menu pane is a Cell list with icons from the desktop width and a Tabbar with icons below it. The content
          pane fills the rest.
        </Text>
      </div>
    }
  />
)

function Menu({ value, onValueChange }) {
  const { narrow } = useSplit()

  if (narrow) {
    return (
      <Tabbar
        aria-label="Sections"
        className="border-t-0"
        items={sections}
        value={value}
        onValueChange={onValueChange}
      />
    )
  }

  return (
    <nav aria-label="Sections" className="flex flex-col p-space-2">
        <List>
            {sections.map((item, index) => (
                <Fragment key={item.value}>
                    {index > 0 ? <Divider /> : null}
                    <Cell
                        selected={item.value === value}
                        before={<span className="flex [&_svg]:size-icon-md">{item.icon}</span>}
                        onClick={() => onValueChange(item.value)}
                    >
                        {item.label}
                    </Cell>
                </Fragment>
            ))}
        </List>
    </nav>
  )
}`

const menuEndSource = exampleSource.replace(
  '<Split\n    className="min-h-80 overflow-hidden rounded-surface border border-border"',
  '<Split\n    menuPosition="end"\n    className="min-h-80 overflow-hidden rounded-surface border border-border"',
)

const meta: Meta<typeof Split> = {
  parameters: {
    docs: {
      description: {
        component:
          'Split is the menu-and-content layout. From the `md` width the `menu` pane sits as a fixed-width column beside the flexible `content` pane, on the start or end side through `menuPosition`; below it the panes stack with the menu at the bottom. `useSplit()` reports `menuPosition` and `narrow` so the menu content can adapt to the width.',
      },
    },
  },
  title: 'Layout/Split',
  component: Split,
  argTypes: {
    menuPosition: { control: 'inline-radio', options: ['start', 'end'] },
    menu: { control: false },
    content: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Split>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string, code?: string) => ({
  docs: {
    description: { story },
    ...(code != null ? { source: { code } } : {}),
  },
})

export const Default: Story = {
  render: function DefaultSplit() {
    const [value, setValue] = useState<Section>('inbox')
    const current = sections.find((item) => item.value === value)

    return (
      <Split
        className="min-h-80 overflow-hidden rounded-surface border border-border"
        menu={<Menu value={value} onValueChange={setValue} />}
        content={
          <div className="flex flex-col gap-space-2 p-space-4">
            <Title>{current?.label}</Title>
            <Text>
              The menu pane is a Cell list with icons from the desktop width and a Tabbar with icons below it. The
              content pane fills the rest.
            </Text>
          </div>
        }
      />
    )
  },
  parameters: desc(
    'Desktop layout: the menu on the left as a list of Cells with icons, the content on the right. Below the `md` width the same menu becomes a Tabbar with icons at the bottom; see the Narrow story.',
    exampleSource,
  ),
}

export const Narrow: Story = {
  render: function NarrowSplit() {
    const [value, setValue] = useState<Section>('inbox')
    const current = sections.find((item) => item.value === value)

    return (
      <Split
        className="min-h-80 overflow-hidden rounded-surface border border-border"
        menu={<Menu value={value} onValueChange={setValue} />}
        content={
          <div className="flex flex-col gap-space-2 p-space-4">
            <Title>{current?.label}</Title>
            <Text>
              The menu pane is a Cell list with icons from the desktop width and a Tabbar with icons below it. The
              content pane fills the rest.
            </Text>
          </div>
        }
      />
    )
  },
  globals: { viewport: 'mobile2' },
  parameters: desc(
    'Mobile layout at the phone viewport. Open the Canvas tab to see it: the Docs page keeps its own width. The panes stack, the content fills the top, and the Tabbar with icons sits at the bottom.',
    exampleSource,
  ),
}

export const MenuEnd: Story = {
  render: function MenuEndSplit() {
    const [value, setValue] = useState<Section>('inbox')
    const current = sections.find((item) => item.value === value)

    return (
      <Split
        menuPosition="end"
        className="min-h-80 overflow-hidden rounded-surface border border-border"
        menu={<Menu value={value} onValueChange={setValue} />}
        content={
          <div className="flex flex-col gap-space-2 p-space-4">
            <Title>{current?.label}</Title>
            <Text>
              The menu pane is a Cell list with icons from the desktop width and a Tabbar with icons below it. The
              content pane fills the rest.
            </Text>
          </div>
        }
      />
    )
  },
  parameters: desc('`menuPosition="end"` moves the menu column to the right of the content on desktop.', menuEndSource),
}

export const ContentOnly: Story = {
  render: () => (
    <Split
      className="min-h-40 overflow-hidden rounded-surface border border-border"
      content={
        <div className="flex flex-col gap-space-2 p-space-4">
          <Title>Inbox</Title>
          <Text>Without a `menu` the content pane takes the full width.</Text>
        </div>
      }
    />
  ),
  parameters: desc('Without `menu` only the content pane renders and it fills the full width.'),
}
