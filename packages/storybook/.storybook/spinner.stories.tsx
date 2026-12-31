import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCheck, IconLoader2, IconX } from '@tabler/icons-react'

import { IconButton, Spinner, Stack } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Spinner> = {
  parameters: {
    docs: {
      description: {
        component:
          'Spinner is an indeterminate activity indicator with control sizes and five colors. It renders a status region named Loading and spins a ring drawn with the current text color; children replace the ring, while `center` places decorative, non-focusable content over the default ring.',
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
    'Three sizes: `sm`, `md` (default), and `lg`. The box follows the control sizes; the ring is the small icon on `sm` and the large icon on `md` and `lg`.',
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
  render: () => (
    <Stack direction="row" align="center" gap="lg">
      <Spinner size="sm" center={<IconCheck aria-hidden="true" className="size-icon-sm" />} />
      <Spinner size="md" center={<IconCheck aria-hidden="true" className="size-icon-md" />} />
      <IconButton aria-label="Stop loading">
        <Spinner size="md" aria-hidden="true" center={<IconX aria-hidden="true" className="size-icon-md" />} />
      </IconButton>
    </Stack>
  ),
  parameters: desc(
    '`center` draws a stationary decorative glyph over the default ring without scaling it to the ring size. The first two spinners keep the default Loading status; the stop composition wraps an `aria-hidden` Spinner in a separately labelled IconButton so the button owns the action name and the spinner adds no live announcement.',
  ),
}
