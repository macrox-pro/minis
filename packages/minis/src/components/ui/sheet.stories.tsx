import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from './button'
import { Sheet } from './sheet'

function SheetDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open sheet</Button>
      <Sheet open={open} onOpenChange={setOpen} title="Filters">
        <p>Sheet content stays usable until dismissed.</p>
        <Button onClick={() => setOpen(false)}>Apply</Button>
      </Sheet>
    </>
  )
}

const meta: Meta<typeof SheetDemo> = {
  parameters: {
    docs: {
      description: {
        component:
          'Sheet is the bottom sheet with the overlay elevation and the shared modal DialogSurface behavior: backdrop press, single Escape, focus trap and return, and scroll lock.',
      },
    },
  },
  title: 'Overlays/Sheet',
  component: SheetDemo,
}

export default meta

type Story = StoryObj<typeof SheetDemo>

export const Default: Story = {}
