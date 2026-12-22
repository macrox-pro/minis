import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { IconCircleCheck } from '@tabler/icons-react'
import { Button, Snackbar } from '@macrox-pro/minis'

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
  parameters: {
    docs: {
      description: {
        component:
          'Snackbar is a transient status toast pinned to the viewport bottom with the overlay elevation. It auto-closes after `duration`, takes `before` and `action` slots, and closes through an icon button named Close.',
      },
    },
  },
  title: 'Feedback/Snackbar',
  component: SnackbarDemo,
}

export default meta

type Story = StoryObj<typeof SnackbarDemo>

export const Default: Story = {}

function SnackbarIconDemo() {
  const [open, setOpen] = useState(true)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Show snackbar</Button>
      <Snackbar open={open} onOpenChange={setOpen} duration={0} before={<IconCircleCheck aria-hidden="true" />}>
        Saved
      </Snackbar>
    </>
  )
}

export const WithIcon: Story = {
  render: () => <SnackbarIconDemo />,
}
