import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { IconLoader2, IconUpload } from '@tabler/icons-react'

import { Button, Spinner, Stack } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Spinner> = {
  parameters: {
    docs: {
      description: {
        component:
          'Spinner is an indeterminate activity indicator with control sizes and five colors. The no-center ring stays icon-sized; `center` expands the ring to the full control box and keeps caller content decorative and independently sized. Children replace the ring and take precedence.',
      },
    },
  },
  title: 'Feedback/Spinner',
  component: Spinner,
  argTypes: {
    size: sizeControl,
    color: { control: 'inline-radio', options: ['accent', 'primary', 'muted', 'destructive', 'success'] },
    center: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Spinner>

export const Default: Story = {
  parameters: desc(
    'The medium size in the accent color. The ring spins with a CSS animation and the element announces itself as Loading.',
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
    'Five colors: `accent` (default), `primary`, `muted`, `destructive`, and `success`. The color only changes the ring stroke.',
  ),
}

export const CustomContent: Story = {
  render: () => (
    <Spinner size="lg" aria-label="Syncing">
      <IconLoader2 aria-hidden="true" className="size-full animate-spin motion-reduce:animate-none" />
    </Spinner>
  ),
  parameters: desc(
    'Children replace the built-in ring. Without the default content the automatic Loading label is not set, so pass `aria-label` yourself.',
  ),
}

export const CenterContent: Story = {
  render: () => {
    const [cancelled, setCancelled] = useState(false)

    return (
      <Stack direction="column" gap="lg">
        <Stack direction="row" align="center" gap="lg">
          <Spinner size="sm" color="muted" center={<IconUpload aria-hidden="true" className="size-icon-sm" />} />
          <Spinner size="md" color="muted" center={<IconUpload aria-hidden="true" className="size-icon-md" />} />
          <Spinner size="lg" color="muted" center={<IconUpload aria-hidden="true" className="size-icon-lg" />} />
        </Stack>
        <div className="flex flex-wrap items-center gap-space-3">
          <Spinner
            size="md"
            color="muted"
            aria-hidden="true"
            center={<IconUpload aria-hidden="true" className="size-icon-md" />}
          />
          <span role="status" aria-live="polite">
            {cancelled ? 'Upload cancelled' : 'Uploading…'}
          </span>
          <Button type="button" variant="secondary" size="md" onClick={() => setCancelled((value) => !value)}>
            {cancelled ? 'Retry' : 'Cancel'}
          </Button>
        </div>
      </Stack>
    )
  },
  parameters: desc(
    'Centered Upload glyphs keep their 16/20/24px icon size while each ring fills its 32/40/48px control. The lower wrapping row pairs one decorative `aria-hidden` Spinner with one persistent polite status and a sibling Cancel/Retry Button; the local toggle has no timer or network work, and the same Button stays mounted and focused.',
  ),
}
