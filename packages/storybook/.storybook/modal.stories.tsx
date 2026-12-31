import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button, Modal } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof Modal> = {
  parameters: {
    docs: {
      description: {
        component:
          'Modal is the centered dialog with the overlay elevation. It shares one DialogSurface: the backdrop closes on a direct mousedown, Escape closes exactly once, focus is trapped and returned, and body scroll is locked while open. Set `dismissible={false}` to block backdrop, Escape, and host Back while keeping explicit close actions available.',
      },
    },
  },
  title: 'Overlays/Modal',
  component: Modal,
  argTypes: {
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    dismissible: { control: 'boolean' },
    title: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof Modal>

export const Default: Story = {
  args: { title: 'Confirm' },
  render: function ModalStory(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal {...args} open={open} onOpenChange={setOpen}>
          <p>Escape or the backdrop closes this dialog.</p>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </Modal>
      </>
    )
  },
  parameters: desc(
    'Controlled with `open` and `onOpenChange`. The dialog is centered, the body scroll is locked, focus moves inside and is trapped until the dialog closes.',
  ),
}

export const InitiallyOpen: Story = {
  tags: ['!autodocs'],
  args: { title: 'Uncontrolled' },
  render: function InitiallyOpenStory(args) {
    const [attempt, setAttempt] = useState(0)
    return (
      <>
        <Button onClick={() => setAttempt((value) => value + 1)}>Reopen modal</Button>
        <Modal key={attempt} {...args} defaultOpen>
          <p>Opened through `defaultOpen` with no owner state. Close it with Escape or the backdrop.</p>
        </Modal>
      </>
    )
  },
  parameters: desc(
    '`defaultOpen` opens the dialog on mount. The owner holds no state: Escape or the backdrop closes it, and the button remounts the dialog to open it again.',
  ),
}

export const WithoutTitle: Story = {
  render: function WithoutTitleStory() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open without title</Button>
        <Modal open={open} onOpenChange={setOpen} aria-label="Untitled dialog">
          <p>Without `title` the dialog has no heading; give it an `aria-label` so it still has an accessible name.</p>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </Modal>
      </>
    )
  },
  parameters: desc('Omitting `title` removes the heading block. Pass `aria-label` for the accessible name.'),
}

export const LongContent: Story = {
  args: { title: 'Terms' },
  render: function LongContentStory(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open long dialog</Button>
        <Modal {...args} open={open} onOpenChange={setOpen}>
          {Array.from({ length: 12 }, (_, index) => (
            <p key={index}>Paragraph {index + 1}: the overlay scrolls while the dialog keeps its width.</p>
          ))}
          <Button onClick={() => setOpen(false)}>Close</Button>
        </Modal>
      </>
    )
  },
  parameters: desc(
    'Content longer than the viewport scrolls inside the overlay; the dialog width stays capped at 24rem.',
  ),
}

export const ImportantForm: Story = {
  render: function ImportantFormStory() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open required form</Button>
        <Modal open={open} onOpenChange={setOpen} dismissible={false} title="Confirm changes">
          <p>Use an explicit action to leave this form. Backdrop press, Escape, and host Back keep it open.</p>
          <div className="flex justify-end gap-space-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Save</Button>
          </div>
        </Modal>
      </>
    )
  },
  parameters: desc(
    '`dismissible={false}` blocks implicit dismissal paths while explicit Cancel and Save buttons remain available.',
  ),
}
