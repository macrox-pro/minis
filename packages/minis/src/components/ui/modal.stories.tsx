import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from './button'
import { Modal } from './modal'

const meta: Meta<typeof Modal> = {
  parameters: {
    docs: {
      description: {
        component:
          'Modal is the centered dialog with the overlay elevation. It shares one DialogSurface: the backdrop closes on a direct mousedown, Escape closes exactly once, focus is trapped and returned, and body scroll is locked while open.',
      },
    },
  },
  title: 'Overlays/Modal',
  component: Modal,
  argTypes: {
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    title: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof Modal>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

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
