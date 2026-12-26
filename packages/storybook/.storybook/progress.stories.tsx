import type { Meta, StoryObj } from '@storybook/react-vite'

import { Progress } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof Progress> = {
  parameters: {
    docs: {
      description: {
        component:
          'Progress renders a determinate bar with a `value` out of `max`, or a row of step segments. The value is clamped to the range, the fill turns success on completion, and the element is a progressbar region named by the caller.',
      },
    },
  },
  title: 'Feedback/Progress',
  component: Progress,
  args: { 'aria-label': 'Upload', value: 40, max: 100 },
  argTypes: {
    variant: { control: 'inline-radio', options: ['bar', 'steps'] },
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    max: { control: 'number' },
    color: { control: 'color' },
  },
}

export default meta

type Story = StoryObj<typeof Progress>

export const Default: Story = {
  parameters: desc(
    'The bar variant at 40 of 100. The fill takes the width of the value over the maximum and animates when the value changes.',
  ),
}

export const Zero: Story = {
  args: { value: 0 },
  parameters: desc('At zero the fill has no width and only the track shows.'),
}

export const Complete: Story = {
  args: { value: 100 },
  parameters: desc('At the maximum the fill switches to the success color.'),
}

export const CompleteColor: Story = {
  args: { value: 100, color: '#15803d' },
  parameters: desc('`color` overrides the completion color; it applies only once the value reaches the maximum.'),
}

export const Clamped: Story = {
  args: { value: 150 },
  parameters: desc('A value above the maximum clamps to it, and a negative value clamps to zero.'),
}

export const CustomRange: Story = {
  args: { value: 3, max: 5, 'aria-label': 'Steps done' },
  parameters: desc('`max` sets the range: three of five is the same 60% fill as 60 of 100.'),
}

export const Values: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-space-3">
      <Progress aria-label="0 percent" value={0} />
      <Progress aria-label="25 percent" value={25} />
      <Progress aria-label="50 percent" value={50} />
      <Progress aria-label="75 percent" value={75} />
      <Progress aria-label="100 percent" value={100} />
    </div>
  ),
  parameters: desc('The fill from empty to complete: 0, 25, 50, 75, and 100 of 100.'),
}

export const Segmented: Story = {
  args: { variant: 'steps', value: 2, max: 4, 'aria-label': 'Checkout' },
  parameters: desc(
    'The steps variant draws one segment per unit up to 100 segments, then scales proportionally. Here the first two of four are active and the rest wait on the border color.',
  ),
}

export const SegmentedFirst: Story = {
  args: { variant: 'steps', value: 1, max: 4, 'aria-label': 'Checkout' },
  parameters: desc('Only the first segment is active.'),
}

export const SegmentedComplete: Story = {
  args: { variant: 'steps', value: 4, max: 4, 'aria-label': 'Checkout' },
  parameters: desc('All segments switch to the success color when the value reaches the maximum.'),
}

export const SegmentedZero: Story = {
  args: { variant: 'steps', value: 0, max: 4, 'aria-label': 'Checkout' },
  parameters: desc('No segment is active at zero.'),
}

export const LargeRange: Story = {
  args: { variant: 'steps', value: 250000, max: 1000000, 'aria-label': 'Records processed' },
  parameters: desc('At most 100 segments fit the container while assistive technology receives the exact count.'),
}
