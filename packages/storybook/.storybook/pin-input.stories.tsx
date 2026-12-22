import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { IconLock } from '@tabler/icons-react'

import { PinInput } from '@macrox-pro/minis'

function PinInputDemo() {
  const [value, setValue] = useState('')
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0">Enter the 4-digit code</p>
      <PinInput value={value} onValueChange={setValue} />
      <p className="m-0 text-muted-foreground">Value: {value || 'empty'}</p>
    </div>
  )
}

const meta: Meta<typeof PinInputDemo> = {
  title: 'Forms/PinInput',
  component: PinInputDemo,
}

export default meta

type Story = StoryObj<typeof PinInputDemo>

export const Default: Story = {}

export const Masked: Story = {
  render: () => <PinInput defaultValue="12" mask />,
}

export const Before: Story = {
  render: () => <PinInput before={<IconLock aria-hidden="true" />} />,
}
