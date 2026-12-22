import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { ActionSheet } from './action-sheet'
import { Button } from './button'

function ActionSheetDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open actions</Button>
      <ActionSheet open={open} onOpenChange={setOpen} title="Item">
        <Button variant="secondary" onClick={() => setOpen(false)}>
          Share
        </Button>
        <Button variant="destructive" onClick={() => setOpen(false)}>
          Delete
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </ActionSheet>
    </>
  )
}

const meta: Meta<typeof ActionSheetDemo> = {
  parameters: {
    docs: {
      description: {
        component:
          'ActionSheet is a bottom action sheet for a short list of choices. It renders one shared DialogSurface with a scroll-locked backdrop, a modal focus trap, the overlay elevation, and Escape closing exactly once; wire it through `open` and `onOpenChange`.',
      },
    },
  },
  title: 'Overlays/ActionSheet',
  component: ActionSheetDemo,
}

export default meta

type Story = StoryObj<typeof ActionSheetDemo>

export const Default: Story = {}
