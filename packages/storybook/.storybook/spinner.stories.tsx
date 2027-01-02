import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef, useState } from 'react'
import { IconCheck, IconLoader2, IconUpload, IconX } from '@tabler/icons-react'

import { Button, Spinner, Stack } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Spinner> = {
  parameters: {
    docs: {
      description: {
        component:
          'Spinner presents caller-controlled loading, success, or error states. Its ring scales with the 32/40/48px control box. `children` stays centered in a padded circular content slot while the ring changes. Success and error use semantic full circles, with an accessible state name and reduced-motion-safe transitions.',
      },
    },
  },
  title: 'Feedback/Spinner',
  component: Spinner,
  argTypes: {
    size: sizeControl,
    color: { control: 'inline-radio', options: ['accent', 'primary', 'muted', 'destructive', 'success'] },
    state: { control: 'inline-radio', options: ['loading', 'success', 'error'] },
  },
}

export default meta

type Story = StoryObj<typeof Spinner>

export const Default: Story = {
  parameters: desc(
    'The default loading state uses the accent quarter arc over a subtle track and announces Loading. The state remains caller-controlled.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack direction="row" align="center" gap="lg">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </Stack>
  ),
  parameters: desc(
    'The control boxes and ring SVG scale together at 32/40/48px for `sm`, `md`, and `lg`. The 24-unit viewBox keeps the same ring proportions across sizes.',
  ),
}

export const SizeSm: Story = {
  args: { size: 'sm' },
  parameters: desc('The small control fits inside compact rows and captions.'),
}

export const SizeLg: Story = {
  args: { size: 'lg' },
  parameters: desc('The large control suits a full-area loading state.'),
}

export const Colors: Story = {
  render: () => (
    <Stack direction="row" align="center" gap="md">
      <Spinner color="accent" />
      <Spinner color="primary" />
      <Spinner color="muted" />
      <Spinner color="destructive" />
      <Spinner color="success" />
    </Stack>
  ),
  parameters: desc(
    'Loading accepts the semantic `accent`, `primary`, `muted`, `destructive`, and `success` colors. Terminal success and error states always use their semantic success and destructive colors.',
  ),
}

export const CustomContent: Story = {
  render: () => (
    <Spinner size="lg" aria-label="Syncing">
      <IconLoader2 aria-hidden="true" className="size-icon-lg" />
    </Spinner>
  ),
  parameters: desc(
    'Children add stationary decorative content above the ring in every state. They do not replace the ring or generated state name; this example supplies its own accessible label.',
  ),
}

export const StateFlow: Story = {
  render: function StateFlowStory() {
    const [flow, setFlow] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const actionRef = useRef<HTMLButtonElement>(null)
    const restoreFocus = useRef(false)

    useEffect(() => {
      if (!restoreFocus.current) return
      actionRef.current?.focus()
      restoreFocus.current = false
    }, [flow])

    function transition(next: 'idle' | 'loading' | 'success' | 'error') {
      restoreFocus.current = true
      setFlow(next)
    }

    const StateIcon = flow === 'success' ? IconCheck : flow === 'error' ? IconX : IconUpload

    return (
      <Stack direction="column" gap="lg">
        <Stack direction="row" align="center" gap="lg" aria-hidden="true">
          <Spinner size="sm" color="muted">
            <IconUpload className="size-icon-sm" />
          </Spinner>
          <Spinner size="md" color="muted">
            <IconUpload className="size-icon-md" />
          </Spinner>
          <Spinner size="lg" color="muted">
            <IconUpload className="size-icon-lg" />
          </Spinner>
        </Stack>
        <Stack direction="row" align="center" gap="sm">
          {flow !== 'idle' ? (
            <>
              <Spinner size="md" state={flow}>
                <StateIcon aria-hidden="true" className="size-icon-md" />
              </Spinner>
              <span aria-live="off">Status: {flow}.</span>
            </>
          ) : null}
          <Stack direction="row" align="center" gap="sm">
            {flow === 'idle' ? (
              <Button ref={actionRef} type="button" onClick={() => transition('loading')}>
                Start
              </Button>
            ) : null}
            {flow === 'loading' ? (
              <>
                <Button ref={actionRef} type="button" onClick={() => transition('success')}>
                  Succeed
                </Button>
                <Button type="button" variant="secondary" onClick={() => transition('error')}>
                  Fail
                </Button>
              </>
            ) : null}
            {flow === 'success' || flow === 'error' ? (
              <Button ref={actionRef} type="button" onClick={() => transition('idle')}>
                Retry
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Stack>
    )
  },
  parameters: desc(
    'Start enters loading with Upload content, Succeed changes the content to Check, and Fail changes it to X. Retry returns to idle. Each icon stays centered in the same padded circular slot while the ring layer changes. Visible status text provides a non-color cue without creating a second live region. The flow has at most two sibling actions, no action inside the ring, and restores keyboard focus to the next primary action after each change.',
  ),
}

export const TerminalContent: Story = {
  render: () => (
    <Stack direction="row" align="center" gap="md">
      <Spinner state="success" aria-label="Upload complete">
        <IconUpload aria-hidden="true" className="size-icon-md" />
      </Spinner>
      <span>Upload complete</span>
    </Stack>
  ),
  parameters: desc(
    'Caller content can remain centered with a complete semantic success circle. The adjacent text makes the result visible without relying on color.',
  ),
}
