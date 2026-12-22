import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button, Stack, Steps } from '@macrox-pro/minis'
import type { StepsProps } from '@macrox-pro/minis'

type StepsItem = StepsProps['items'][number]

const shortItems: StepsItem[] = [
  { value: 'cart', title: 'Cart', description: 'Review the items in the order.' },
  { value: 'address', title: 'Address', description: 'Confirm where the order ships.' },
  { value: 'pay', title: 'Pay', description: 'Charge the saved card.' },
]

const fiveItems: StepsItem[] = [
  { value: 'cart', title: 'Cart', description: 'Review the items in the order.' },
  { value: 'address', title: 'Address', description: 'Confirm where the order ships.' },
  { value: 'pay', title: 'Pay', description: 'Charge the saved card.' },
  { value: 'ship', title: 'Ship', description: 'Hand the parcel to the carrier.' },
  { value: 'deliver', title: 'Deliver', description: 'Arrive at the pick-up point.' },
]

const meta: Meta<typeof Steps> = {
  parameters: {
    docs: {
      description: {
        component:
          'Steps renders a stage rail with numbered or checked markers. The mode controls which descriptions stay open, all, one (pressable), or progress, and `onCurrentChange` reports the stage.',
      },
    },
  },
  title: 'Collections/Steps',
  component: Steps,
  argTypes: {
    mode: { control: 'inline-radio', options: ['all', 'one', 'progress'] },
    marker: { control: 'inline-radio', options: ['number', 'check'] },
  },
}

export default meta

type Story = StoryObj<typeof Steps>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    mode: 'all',
    items: shortItems,
  },
  parameters: desc(
    'The default `all` mode: every description stays open and every marker shows its stage number. Nothing is pressable.',
  ),
}

export const All: Story = {
  args: {
    mode: 'all',
    items: fiveItems,
  },
  parameters: desc(
    '`mode="all"` across five stages: the connector grows with the list and every description stays open.',
  ),
}

export const LongText: Story = {
  args: {
    mode: 'all',
    items: [
      {
        value: 'cart',
        title: 'Cart review with a long stage title that wraps onto the next line in a narrow column',
        description:
          'Check quantities, gift notes, and the delivery window. This description is long enough to wrap across several lines so the stage list can show wrapping copy.',
      },
      { value: 'address', title: 'Address', description: 'Confirm where the order ships.' },
      { value: 'pay', title: 'Pay', description: 'Charge the saved card.' },
    ],
  },
  parameters: desc(
    'Long copy wraps in the body column while the marker rail keeps its width; the connector stretches to the tallest stage.',
  ),
}

export const One: Story = {
  args: {
    mode: 'one',
    defaultCurrent: 0,
    items: shortItems,
  },
  parameters: desc(
    '`mode="one"` makes every title a button. Press a stage to open its description and close the others; `aria-expanded` follows and the open stage carries `aria-current="step"`.',
  ),
}

export const Progress: Story = {
  args: {
    mode: 'progress',
    current: 1,
    items: shortItems,
  },
  parameters: desc(
    '`mode="progress"` with `current={1}`: finished stages get filled markers, the current stage is open and marked `aria-current="step"`, and later stages wait with outlined markers.',
  ),
}

export const LastStep: Story = {
  args: {
    mode: 'progress',
    current: 2,
    items: shortItems,
  },
  parameters: desc('The last stage is current: every marker is filled and only the last description is open.'),
}

function ProgressModeDemo() {
  const [current, setCurrent] = useState(1)
  return (
    <Stack>
      <Steps mode="progress" current={current} items={shortItems} />
      <Stack direction="row">
        <Button variant="secondary" onClick={() => setCurrent((value) => Math.max(0, value - 1))}>
          Back
        </Button>
        <Button onClick={() => setCurrent((value) => Math.min(shortItems.length - 1, value + 1))}>Next</Button>
      </Stack>
    </Stack>
  )
}

export const ProgressMode: Story = {
  render: () => <ProgressModeDemo />,
  parameters: desc(
    'Controlled through `current`: Back and Next move the stage and the rail follows. The value stays clamped to the item range, so the buttons stop at the first and last stage.',
  ),
}

export const Marker: Story = {
  args: {
    mode: 'progress',
    current: 1,
    marker: 'check',
    items: shortItems,
  },
  parameters: desc(
    '`marker="check"` replaces the number with a check icon on finished stages only; the current and waiting stages keep their numbers.',
  ),
}

export const WithoutDescriptions: Story = {
  args: {
    mode: 'one',
    items: [
      { value: 'cart', title: 'Cart' },
      { value: 'address', title: 'Address' },
      { value: 'pay', title: 'Pay' },
    ],
  },
  parameters: desc(
    'Items without a description render titles only: no panel exists, so there is nothing to open even in `one` mode.',
  ),
}
