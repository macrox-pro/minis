import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCircleCheck, IconInfoCircle } from '@tabler/icons-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { Button, Snackbar } from '@macrox-pro/minis'
import { desc } from '../src/story'

/** The snackbar is fixed to the viewport bottom, so the demos reserve some height. */
function Stage({ children }: { children: ReactNode }) {
  return <div className="min-h-48">{children}</div>
}

const meta: Meta<typeof Snackbar> = {
  parameters: {
    docs: {
      description: {
        component:
          'Snackbar is a transient status toast pinned to the viewport bottom with the overlay elevation. It renders through the portal as a status region, auto-closes after `duration` (four seconds by default, `0` keeps it open), takes `before` and `action` slots, and closes through an icon button named Close by default; `closeLabel` overrides that accessible name. Open snackbars form one coordinated portal batch: the newest stays in front with its message visible, up to two older cards scale down and peek behind it with their content hidden and inert, and a fourth waits in a FIFO queue without rendering a portal node until the batch releases. The painted card animates in and out, exiting cards stay mounted until their own exit animation finishes, and survivors restack; reduced motion removes all of this motion. Providers can also own these instances through SnackbarProvider and useSnackbar.',
      },
    },
  },
  title: 'Overlays/Snackbar',
  component: Snackbar,
  argTypes: {
    open: { control: false },
    defaultOpen: { control: false },
    onOpenChange: { control: false },
    before: { control: false },
    action: { control: false },
    duration: { control: 'number' },
    motion: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Snackbar>

export const Default: Story = {
  render: function DefaultSnackbar() {
    const [open, setOpen] = useState(false)
    return (
      <Stage>
        <Button onClick={() => setOpen(true)}>Show snackbar</Button>
        <Snackbar open={open} onOpenChange={setOpen} duration={4000}>
          Saved
        </Snackbar>
      </Stage>
    )
  },
  parameters: desc(
    'Controlled with `open` and `onOpenChange`. Press the button: the toast slides in at the bottom of the story viewport and closes itself after four seconds.',
  ),
}

export const Pinned: Story = {
  tags: ['!autodocs'],
  render: function PinnedSnackbar() {
    const [open, setOpen] = useState(true)
    return (
      <Stage>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Show snackbar again
        </Button>
        <Snackbar open={open} onOpenChange={setOpen} duration={0} closeLabel="Dismiss notification">
          Three items were removed. This message stays until you close it.
        </Snackbar>
      </Stage>
    )
  },
  parameters: desc(
    '`duration={0}` disables the auto-close timer: the toast stays until its button is pressed. This instance sets `closeLabel` to “Dismiss notification”. It is open on load, so scroll to the bottom of the story viewport to see it.',
  ),
}

export const Uncontrolled: Story = {
  render: function UncontrolledSnackbar() {
    const [key, setKey] = useState(0)
    return (
      <Stage>
        <Button onClick={() => setKey((value) => value + 1)}>Show snackbar</Button>
        {key > 0 ? (
          <Snackbar key={key} defaultOpen duration={3000}>
            Draft saved
          </Snackbar>
        ) : null}
      </Stage>
    )
  },
  parameters: desc(
    'Without `open` the snackbar owns its state: `defaultOpen` opens it on mount and the timer or the Close button closes it. The button remounts it to show it again.',
  ),
}

export const WithIcon: Story = {
  tags: ['!autodocs'],
  render: function IconSnackbar() {
    const [open, setOpen] = useState(true)
    return (
      <Stage>
        <Button onClick={() => setOpen(true)}>Show snackbar</Button>
        <Snackbar open={open} onOpenChange={setOpen} duration={0} before={<IconCircleCheck aria-hidden="true" />}>
          Saved
        </Snackbar>
      </Stage>
    )
  },
  parameters: desc('The `before` slot holds a leading icon sized to the medium icon token.'),
}

export const WithAction: Story = {
  tags: ['!autodocs'],
  render: function ActionSnackbar() {
    const [open, setOpen] = useState(true)
    return (
      <Stage>
        <Button onClick={() => setOpen(true)}>Show snackbar</Button>
        <Snackbar
          open={open}
          onOpenChange={setOpen}
          duration={0}
          before={<IconInfoCircle aria-hidden="true" />}
          action={
            <Button variant="outline" size="sm" className="border-current bg-transparent text-current">
              Undo
            </Button>
          }
        >
          Item moved to Archive
        </Snackbar>
      </Stage>
    )
  },
  parameters: desc(
    'The `action` slot renders a caller-provided control before the Close button. On the dark toast the action carries its own colors through a class.',
  ),
}

export const LongText: Story = {
  tags: ['!autodocs'],
  render: function LongSnackbar() {
    const [open, setOpen] = useState(true)
    return (
      <Stage>
        <Button onClick={() => setOpen(true)}>Show snackbar</Button>
        <Snackbar open={open} onOpenChange={setOpen} duration={0}>
          The upload was paused because the connection dropped. It resumes automatically when you are back online.
        </Snackbar>
      </Stage>
    )
  },
  parameters: desc(
    'Long copy wraps inside the toast; the message column shrinks while the icon, action, and Close button keep their width.',
  ),
}

export const Stacked: Story = {
  tags: ['!autodocs'],
  render: function StackedSnackbars() {
    const [open, setOpen] = useState([true, true, true])
    return (
      <Stage>
        <Button onClick={() => setOpen([true, true, true])}>Show three snackbars</Button>
        {open.map((isOpen, index) => (
          <Snackbar
            key={index}
            open={isOpen}
            duration={0}
            onOpenChange={(next) => setOpen((current) => current.map((value, item) => (item === index ? next : value)))}
          >
            {`Stacked message ${index + 1}`}
          </Snackbar>
        ))}
      </Stage>
    )
  },
  parameters: desc(
    'Three separate `Snackbar` mounts stay open together. The newest message is in front. The older cards peek above it, scaled down, with their content hidden. Close the front snackbar and the next one moves to the front. A fourth mount would wait queued without rendering until this batch releases.',
  ),
}

export const CustomMotion: Story = {
  tags: ['!autodocs'],
  render: function CustomMotionSnackbar() {
    const [open, setOpen] = useState(true)
    return (
      <Stage>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Show snackbar again
        </Button>
        <Snackbar open={open} onOpenChange={setOpen} duration={0} motion={{ enter: 320, exit: 480, restack: 260 }}>
          Custom enter, exit and restack durations
        </Snackbar>
      </Stage>
    )
  },
  parameters: desc(
    'The `motion` prop sets per-instance enter, exit and restack durations in milliseconds; `0` disables a motion and omitted or invalid values fall back to the shared CSS defaults. The card remains attached to the stack through a slower exit, and `prefers-reduced-motion: reduce` still disables every animation.',
  ),
}
