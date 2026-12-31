import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCheck, IconTag, IconX } from '@tabler/icons-react'
import { useLayoutEffect, useRef, useState } from 'react'

import { Button, IconButton, Tag } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Tag> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tag is a compact chip with control heights and optional before and after slots; the adorned gap follows the size. It renders a span, so it is a label rather than a control.',
      },
    },
  },
  title: 'Display/Tag',
  component: Tag,
  args: { children: 'News' },
  argTypes: {
    size: sizeControl,
    before: { control: false },
    after: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Tag>

export const Default: Story = {
  parameters: desc('A chip in the default `md` size: control height, a border, the background fill, and caption text.'),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Tag size="sm">News</Tag>
      <Tag size="md">News</Tag>
      <Tag size="lg">News</Tag>
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Height follows the control size tokens; the text size stays the same.',
  ),
}

export const SizeSm: Story = {
  args: { size: 'sm' },
  parameters: desc('The small size on the small control height.'),
}

export const SizeLg: Story = {
  args: { size: 'lg' },
  parameters: desc('The large size on the large control height.'),
}

export const Before: Story = {
  args: { before: <IconTag aria-hidden="true" />, children: 'News' },
  parameters: desc('The `before` slot holds a leading icon; the gap and the icon size follow the tag size.'),
}

export const After: Story = {
  args: { after: <IconCheck aria-hidden="true" />, children: 'News' },
  parameters: desc(
    'The `after` slot holds a decorative trailing icon; here a check marks a verified tag. Tag content stays presentational rather than a remove control.',
  ),
}

export const BeforeAndAfter: Story = {
  args: { before: <IconTag aria-hidden="true" />, after: <IconCheck aria-hidden="true" />, children: 'News' },
  parameters: desc('Both decorative slots together frame the label: a leading tag icon and a trailing check.'),
}

function RemovableTagGroup() {
  const [present, setPresent] = useState(true)
  const actionRef = useRef<HTMLButtonElement>(null)
  const pendingFocusRef = useRef<boolean | null>(null)

  useLayoutEffect(() => {
    if (pendingFocusRef.current !== present) return
    pendingFocusRef.current = null
    actionRef.current?.focus()
  }, [present])

  function removeTopic() {
    pendingFocusRef.current = false
    setPresent(false)
  }

  function restoreTopic() {
    pendingFocusRef.current = true
    setPresent(true)
  }

  return (
    <div className="flex max-w-sm flex-wrap items-center gap-space-2">
      <Tag>News</Tag>
      <Tag size="sm">Draft</Tag>
      {present ? (
        <Tag
          size="sm"
          before={<IconTag aria-hidden="true" />}
          after={
            <span className="-me-space-2">
              <IconButton
                ref={actionRef}
                type="button"
                size="sm"
                aria-label="Remove Topic"
                className="bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground"
                onClick={removeTopic}
              >
                <IconX aria-hidden="true" />
              </IconButton>
            </span>
          }
        >
          Topic
        </Tag>
      ) : (
        <Button ref={actionRef} type="button" size="sm" onClick={restoreTopic}>
          Restore Topic
        </Button>
      )}
      <Tag size="lg">Long label that keeps the chip height</Tag>
    </div>
  )
}

export const Group: Story = {
  render: () => <RemovableTagGroup />,
  parameters: desc(
    'Several tags in a wrapping row: mixed sizes, an adorned chip, a long label that keeps the chip height, and a real removable Topic chip. `Tag` stays presentational: the story places a separate 32px IconButton named `Remove Topic` in the `after` slot, then swaps only that chip for a `Restore Topic` Button and returns focus to the new action.',
  ),
}
