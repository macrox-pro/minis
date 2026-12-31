import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef, useState } from 'react'
import { IconLoader2, IconSparkles, IconUpload } from '@tabler/icons-react'

import { Button, Spinner, Stack } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Spinner> = {
  parameters: {
    docs: {
      description: {
        component:
          'Spinner presents caller-controlled loading, success, or error states. Loading uses a reduced-motion-safe ring; completion states use static success/destructive colors and private check/close glyphs. Explicit `color` wins, and `stateIcon` replaces a completion glyph. `center` decorates only the loading ring; children replace built-in content and its automatic label.',
      },
    },
  },
  title: 'Feedback/Spinner',
  component: Spinner,
  argTypes: {
    size: sizeControl,
    color: { control: 'inline-radio', options: ['accent', 'primary', 'muted', 'destructive', 'success'] },
    state: { control: 'inline-radio', options: ['loading', 'success', 'error'] },
    stateIcon: { control: false },
    center: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Spinner>

export const Default: Story = {
  parameters: desc(
    'The default loading state uses the accent color, a reduced-motion-safe ring, and a polite Loading status. State changes stay caller-owned.',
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
    'Three sizes: `sm`, `md` (default), and `lg`. The control boxes are 32/40/48px; no-center rings are 16/24/24px, while rings with `center` fill their control boxes.',
  ),
}

export const SizeSm: Story = {
  args: { size: 'sm' },
  parameters: desc('The small size fits inside compact rows and captions.'),
}

export const SizeLg: Story = {
  args: { size: 'lg' },
  parameters: desc('The large size suits a full-area loading state.'),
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
    'Five semantic colors: `accent`, `primary`, `muted`, `destructive`, and `success`. State defaults are accent for loading, success for success, and destructive for error; an explicit color wins.',
  ),
}

export const CustomContent: Story = {
  render: () => (
    <Spinner size="lg" aria-label="Syncing">
      <IconLoader2 aria-hidden="true" className="size-full animate-spin motion-reduce:animate-none" />
    </Spinner>
  ),
  parameters: desc(
    'Children replace all built-in content and the automatic state label. Pass `aria-label` for custom content.',
  ),
}

export const CenterContent: Story = {
  render: () => {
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

    return (
      <Stack direction="column" gap="lg">
        <Stack direction="row" align="center" gap="lg">
          <Spinner
            aria-hidden="true"
            size="sm"
            color="muted"
            center={<IconUpload aria-hidden="true" className="size-icon-sm" />}
          />
          <Spinner
            aria-hidden="true"
            size="md"
            color="muted"
            center={<IconUpload aria-hidden="true" className="size-icon-md" />}
          />
          <Spinner
            aria-hidden="true"
            size="lg"
            color="muted"
            center={<IconUpload aria-hidden="true" className="size-icon-lg" />}
          />
        </Stack>
        <div className="flex flex-wrap items-center gap-space-3">
          {flow === 'idle' ? null : (
            <Spinner
              size="md"
              state={flow}
              center={flow === 'loading' ? <IconUpload aria-hidden="true" className="size-icon-md" /> : undefined}
            />
          )}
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
        </div>
      </Stack>
    )
  },
  parameters: desc(
    'The top three centered Upload size samples are decorative and hidden from the accessibility tree. Each icon keeps its 16/20/24px size while the loading ring fills its 32/40/48px control. The lower flow starts idle with no Spinner, then Start shows loading, Succeed or Fail shows a static semantic completion state, and Retry returns to idle. The transition is local, the flow exposes exactly one polite status while active, and keyboard focus follows the primary sibling Button.',
  ),
}

export const StateIconOverride: Story = {
  render: () => (
    <Spinner size="lg" state="success" stateIcon={<IconSparkles aria-hidden="true" className="size-full" />} />
  ),
  parameters: desc(
    'A caller-provided decorative `stateIcon` replaces the private completion glyph. It fills the fixed wrapper and inherits the success color; the accessible Success label stays automatic.',
  ),
}
