import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconPin } from '@tabler/icons-react'
import { useState } from 'react'

import { Stack, Toggle } from '@macrox-pro/minis'
import { desc, sizeControl } from '../src/story'

const meta: Meta<typeof Toggle> = {
  parameters: {
    docs: {
      description: {
        component:
          'Toggle is a native button with a stable accessible name and controlled or uncontrolled pressed state. ToggleGroup owns selection when a Toggle is inside a group.',
      },
    },
  },
  title: 'Actions/Toggle',
  component: Toggle,
  args: { children: 'Pin' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['ghost', 'outline'] },
    size: sizeControl,
  },
}

export default meta

type Story = StoryObj<typeof Toggle>

export const Default: Story = {
  render: ({ children, ...args }) => (
    <Toggle {...args}>
      <IconPin aria-hidden="true" />
      {children}
    </Toggle>
  ),
  parameters: desc(
    'A labelled native toggle. Space and Enter activate it, and the label stays stable as pressed changes.',
  ),
}

export const Controlled: Story = {
  render: function ControlledToggle() {
    const [pressed, setPressed] = useState(false)
    return (
      <Toggle pressed={pressed} onPressedChange={setPressed}>
        <IconPin aria-hidden="true" />
        Pin
      </Toggle>
    )
  },
  parameters: desc('The owner receives the requested pressed value and controls the rendered state.'),
}

export const VariantsAndSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-3">
      <Toggle size="sm">Small</Toggle>
      <Toggle variant="outline">Outline</Toggle>
      <Toggle size="lg" defaultPressed>
        Large pressed
      </Toggle>
    </div>
  ),
  parameters: desc(
    'Ghost and outline variants use the Button size and focus treatment. The pressed ring does not change layout.',
  ),
}

export const Disabled: Story = {
  render: () => (
    <Stack direction="row" gap="sm" align="center">
      <Toggle disabled>Disabled off</Toggle>
      <Toggle disabled defaultPressed>
        Disabled on
      </Toggle>
    </Stack>
  ),
  parameters: desc('Disabled off and on states remain distinguishable and do not respond to activation.'),
}
