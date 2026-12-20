import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from './button'
import { Snackbar } from './snackbar'

function SnackbarDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Show snackbar</Button>
      <Snackbar open={open} onOpenChange={setOpen} duration={4000}>
        Saved
      </Snackbar>
    </>
  )
}

const meta: Meta<typeof SnackbarDemo> = {
  title: 'Feedback/Snackbar',
  component: SnackbarDemo,
}

export default meta

type Story = StoryObj<typeof SnackbarDemo>

export const Default: Story = {}
