import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from './button'
import { Modal } from './modal'

function ModalDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <Modal open={open} onOpenChange={setOpen} title="Confirm">
        <p>Escape or the backdrop closes this dialog.</p>
        <Button onClick={() => setOpen(false)}>Close</Button>
      </Modal>
    </>
  )
}

const meta: Meta<typeof ModalDemo> = {
  parameters: {
    docs: {
      description: {
        component:
          'Modal is the centered dialog with the overlay elevation. It shares one DialogSurface: the backdrop closes on a direct mousedown, Escape closes exactly once, focus is trapped and returned, and body scroll is locked while open.',
      },
    },
  },
  title: 'Overlays/Modal',
  component: ModalDemo,
}

export default meta

type Story = StoryObj<typeof ModalDemo>

export const Default: Story = {}
