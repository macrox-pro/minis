import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { ActionSheet, Button, Divider } from '@macrox-pro/minis'

const meta: Meta<typeof ActionSheet> = {
  parameters: {
    docs: {
      description: {
        component:
          'ActionSheet is a bottom action sheet for a short list of choices. It renders one shared DialogSurface with a scroll-locked backdrop, a modal focus trap, the overlay elevation, and Escape closing exactly once; wire it through `open` and `onOpenChange`.',
      },
    },
  },
  title: 'Overlays/ActionSheet',
  component: ActionSheet,
  argTypes: {
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    title: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof ActionSheet>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: { title: 'Item' },
  render: function ActionSheetStory(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open actions</Button>
        <ActionSheet {...args} open={open} onOpenChange={setOpen}>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Share
          </Button>
          <Button variant="destructive" onClick={() => setOpen(false)}>
            Delete
          </Button>
          <Divider />
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </ActionSheet>
      </>
    )
  },
  parameters: desc(
    'Controlled with `open` and `onOpenChange`. Each action is a full-width button; a destructive action uses the destructive variant and Cancel closes without a result.',
  ),
}

export const WithoutTitle: Story = {
  render: function WithoutTitleStory() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open without title</Button>
        <ActionSheet open={open} onOpenChange={setOpen} aria-label="Photo actions">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Take photo
          </Button>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Choose from gallery
          </Button>
          <Divider />
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </ActionSheet>
      </>
    )
  },
  parameters: desc(
    'Without `title` the actions start at the top edge. Pass `aria-label` so the dialog keeps an accessible name.',
  ),
}

export const InitiallyOpen: Story = {
  args: { title: 'Share' },
  render: function InitiallyOpenStory(args) {
    const [attempt, setAttempt] = useState(0)
    return (
      <>
        <Button onClick={() => setAttempt((value) => value + 1)}>Reopen actions</Button>
        <ActionSheet key={attempt} {...args} defaultOpen>
          <Button variant="secondary">Copy link</Button>
          <Button variant="secondary">Send in chat</Button>
        </ActionSheet>
      </>
    )
  },
  parameters: desc(
    '`defaultOpen` opens the action sheet on mount with no owner state. Escape or the backdrop closes it.',
  ),
}
