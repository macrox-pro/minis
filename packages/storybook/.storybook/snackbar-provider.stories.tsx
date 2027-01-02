import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCircleCheck, IconInfoCircle } from '@tabler/icons-react'
import { useRef } from 'react'
import type { ReactNode } from 'react'

import { Button, SnackbarProvider, useSnackbar } from '@macrox-pro/minis'
import { desc } from '../src/story'

function Stage({ children }: { children: ReactNode }) {
  return <div className="flex min-h-48 flex-wrap items-start gap-space-2">{children}</div>
}

function DefaultDemo() {
  const { add } = useSnackbar()
  return (
    <Stage>
      <Button onClick={() => add({ content: 'Draft saved' })}>Show snackbar</Button>
    </Stage>
  )
}

function ActionDemo() {
  const { add, dismiss } = useSnackbar()
  function addAction() {
    let id = ''
    id = add({
      content: 'Item moved to Archive',
      before: <IconInfoCircle aria-hidden="true" />,
      duration: 0,
      action: (
        <Button
          variant="outline"
          size="sm"
          className="border-current bg-transparent text-current"
          onClick={() => {
            dismiss(id)
            add({ content: 'Item restored', before: <IconCircleCheck aria-hidden="true" /> })
          }}
        >
          Undo
        </Button>
      ),
    })
  }
  return (
    <Stage>
      <Button onClick={addAction}>Show action snackbar</Button>
    </Stage>
  )
}

function PersistentDemo() {
  const { add } = useSnackbar()
  return (
    <Stage>
      <Button
        onClick={() =>
          add({
            content: 'Three items were removed. This message stays until you close it.',
            duration: 0,
            closeLabel: 'Dismiss notification',
          })
        }
      >
        Show persistent snackbar
      </Button>
    </Stage>
  )
}

function StackedDemo() {
  const { add } = useSnackbar()
  const count = useRef(0)
  function showThree() {
    for (let index = 0; index < 3; index += 1) {
      count.current += 1
      add({ content: `Stacked message ${count.current}`, duration: 0 })
    }
  }
  return (
    <Stage>
      <Button onClick={showThree}>Show three snackbars</Button>
    </Stage>
  )
}

function BurstDemo() {
  const { add } = useSnackbar()
  const count = useRef(0)
  function showFive() {
    for (let index = 0; index < 5; index += 1) {
      count.current += 1
      add({ content: `Burst message ${count.current}`, duration: 1200 })
    }
  }
  return (
    <Stage>
      <Button onClick={showFive}>Show five snackbars</Button>
    </Stage>
  )
}

function DismissAndClearDemo() {
  const { add, dismiss, clear } = useSnackbar()
  const ids = useRef<string[]>([])
  const count = useRef(0)
  function addOne() {
    count.current += 1
    ids.current.push(add({ content: `Message ${count.current}`, duration: 0 }))
  }
  return (
    <Stage>
      <Button onClick={addOne}>Add message</Button>
      <Button variant="secondary" onClick={() => dismiss(ids.current.at(-1) ?? '')}>
        Dismiss last
      </Button>
      <Button variant="secondary" onClick={() => clear()}>
        Clear all
      </Button>
    </Stage>
  )
}

function OuterControls() {
  const { add, clear } = useSnackbar()
  const count = useRef(0)
  return (
    <>
      <Button
        onClick={() => {
          count.current += 1
          add({ content: `Outer ${count.current}`, duration: 0 })
        }}
      >
        Add outer
      </Button>
      <Button variant="secondary" onClick={() => clear()}>
        Clear outer
      </Button>
    </>
  )
}

function InnerControls() {
  const { add, clear } = useSnackbar()
  const count = useRef(0)
  return (
    <>
      <Button
        onClick={() => {
          count.current += 1
          add({ content: `Inner ${count.current}`, duration: 0 })
        }}
      >
        Add inner
      </Button>
      <Button variant="secondary" onClick={() => clear()}>
        Clear inner
      </Button>
    </>
  )
}

function NestedDemo() {
  return (
    <SnackbarProvider>
      <Stage>
        <OuterControls />
        <SnackbarProvider>
          <InnerControls />
        </SnackbarProvider>
      </Stage>
    </SnackbarProvider>
  )
}

function MotionDemo() {
  const { add } = useSnackbar()
  return (
    <Stage>
      <Button
        onClick={() =>
          add({
            content: 'Custom provider motion',
            duration: 0,
            motion: { exit: 420 },
          })
        }
      >
        Show with slower exit
      </Button>
    </Stage>
  )
}

const meta: Meta<typeof SnackbarProvider> = {
  parameters: {
    docs: {
      description: {
        component:
          'SnackbarProvider owns scoped Snackbar commands for its subtree without rendering a wrapper element. `useSnackbar()` returns stable `add`, `dismiss` and `clear` controls; `add` returns a provider-unique id synchronously and accepts the Snackbar slots plus `duration`, `closeLabel` and `motion`. Provider and per-add durations and motion fields resolve add over provider over shared defaults. On a shared portal target, nested providers and standalone Snackbars share one presentation coordinator: up to three cards form a sealed batch with a FIFO pending queue, only the open front counts down, and exiting cards stay mounted until their own exit animation completes. `duration={0}` keeps a card open until dismissed; hover, focus-within and a hidden document pause the countdown; reduced motion removes all motion.',
      },
    },
  },
  title: 'Overlays/SnackbarProvider',
  component: SnackbarProvider,
  argTypes: {
    children: { control: false },
    duration: { control: 'number' },
    closeLabel: { control: 'text' },
    motion: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof SnackbarProvider>

export const Default: Story = {
  render: () => (
    <SnackbarProvider>
      <DefaultDemo />
    </SnackbarProvider>
  ),
  parameters: desc(
    'Call `add({ content })` from `useSnackbar()`. The provider-owned snackbar auto-closes after the shared four-second default and exits through its own animation before release.',
  ),
}

export const WithAction: Story = {
  tags: ['!autodocs'],
  render: () => (
    <SnackbarProvider>
      <ActionDemo />
    </SnackbarProvider>
  ),
  parameters: desc(
    'The action slot takes a caller control before the Close button. The Undo action dismisses its own card and adds a confirmation; the alert icon is decorative and aria-hidden.',
  ),
}

export const Persistent: Story = {
  tags: ['!autodocs'],
  render: () => (
    <SnackbarProvider>
      <PersistentDemo />
    </SnackbarProvider>
  ),
  parameters: desc(
    '`duration: 0` disables auto-close for a provider-owned card. The close label can be overridden per add and the Close button remains the only dismissal control.',
  ),
}

export const Stacked: Story = {
  tags: ['!autodocs'],
  render: () => (
    <SnackbarProvider>
      <StackedDemo />
    </SnackbarProvider>
  ),
  parameters: desc(
    'Three additions in one call order form a batch with the newest card in front and up to two inert, visually collapsed previews behind it.',
  ),
}

export const Burst: Story = {
  tags: ['!autodocs'],
  render: () => (
    <SnackbarProvider>
      <BurstDemo />
    </SnackbarProvider>
  ),
  parameters: desc(
    'Five additions in one burst fill the three-slot batch and keep the fourth and fifth queued without portal nodes. Only the open front counts down; after the first batch releases, the next FIFO items are admitted in order.',
  ),
}

export const DismissAndClear: Story = {
  tags: ['!autodocs'],
  render: () => (
    <SnackbarProvider>
      <DismissAndClearDemo />
    </SnackbarProvider>
  ),
  parameters: desc(
    '`dismiss(id)` closes one card from the calling provider and `clear()` closes every open card and drops queued cards owned by that provider. Unknown or stale ids are no-ops.',
  ),
}

export const NestedProviders: Story = {
  tags: ['!autodocs'],
  render: () => <NestedDemo />,
  parameters: desc(
    'Nested providers keep independent command scopes while sharing one physical stack on the portal target. Clearing the inner provider leaves outer cards untouched, and all cards still follow one FIFO batch order.',
  ),
}

export const Motion: Story = {
  tags: ['!autodocs'],
  render: () => (
    <SnackbarProvider motion={{ enter: 100, exit: 200, restack: 300 }}>
      <MotionDemo />
    </SnackbarProvider>
  ),
  parameters: desc(
    '`motion` on the provider sets enter, exit and restack durations for its cards and can be refined per add. Values are finite non-negative milliseconds; `0` disables a motion, and reduced motion overrides both.',
  ),
}
