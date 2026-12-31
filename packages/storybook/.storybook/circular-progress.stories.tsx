import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCheck } from '@tabler/icons-react'

import { CircularProgress, Stack } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof CircularProgress> = {
  parameters: {
    docs: {
      description: {
        component:
          'CircularProgress is a determinate circular progress indicator for the Feedback group. `value` is required and clamped between `0` and `max` (default `100`); the static SVG track and arc are hidden from assistive technology while the `progressbar` root exposes the normalized range and value. `children` render as one stationary decorative slot centered inside the ring, for example a percentage or icon.',
      },
    },
  },
  title: 'Feedback/CircularProgress',
  component: CircularProgress,
  args: { 'aria-label': 'Progress', value: 60 },
  argTypes: {
    size: sizeControl,
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    max: { control: 'number' },
    children: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof CircularProgress>

export const Default: Story = {
  parameters: desc(
    'The medium ring at 60 of 100. The arc starts at the top and advances clockwise in the primary text color; the track uses the border token. There is no animation or live announcement.',
  ),
}

export const States: Story = {
  render: () => (
    <Stack direction="row" align="center" gap="lg">
      <CircularProgress aria-label="Small progress" size="sm" value={25}>
        25%
      </CircularProgress>
      <CircularProgress aria-label="Medium progress" size="md" value={60}>
        60%
      </CircularProgress>
      <CircularProgress aria-label="Large progress" size="lg" value={100}>
        <IconCheck aria-hidden="true" className="size-icon-lg" />
      </CircularProgress>
    </Stack>
  ),
  parameters: desc(
    'Sizes `sm`, `md` and `lg` with centered content: a percentage at small and medium and a decorative check icon at full progress. The centered content is hidden from assistive technology; the caller-provided `aria-label` names each progressbar.',
  ),
}

export const CustomMax: Story = {
  args: { 'aria-label': 'Uploaded files', max: 8, value: 5 },
  parameters: desc('`max` other than 100 scales both the arc and the announced range; five of eight is 62.5%.'),
}
