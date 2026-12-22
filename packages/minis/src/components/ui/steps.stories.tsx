import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from './button'
import { Stack } from './stack'
import { Steps } from './steps'
import type { StepsItem } from './steps'

const shortItems: StepsItem[] = [
  { value: 'cart', title: 'Cart', description: 'Review the items in the order.' },
  { value: 'address', title: 'Address', description: 'Confirm where the order ships.' },
  { value: 'pay', title: 'Pay', description: 'Charge the saved card.' },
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
}

export default meta

type Story = StoryObj<typeof Steps>

export const Default: Story = {
  args: {
    mode: 'all',
    items: shortItems,
  },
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
}

export const All: Story = {
  args: {
    mode: 'all',
    items: shortItems,
  },
}

export const One: Story = {
  args: {
    mode: 'one',
    defaultCurrent: 0,
    items: shortItems,
  },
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
}

export const Marker: Story = {
  args: {
    mode: 'progress',
    current: 1,
    marker: 'check',
    items: shortItems,
  },
}
