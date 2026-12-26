import type { Meta, StoryObj } from '@storybook/react-vite'
import { useId } from 'react'

import { Field, Input, Label, Stack } from '@macrox-pro/minis'
import { desc, weightControl } from '../src/story'

const meta: Meta<typeof Label> = {
  title: 'Forms/Label',
  component: Label,
  parameters: {
    docs: {
      description: {
        component:
          'Label renders a native label. Pair htmlFor with a control id, or let Field connect one kit control automatically.',
      },
    },
  },
  argTypes: { weight: weightControl },
  args: { children: 'Email' },
}

export default meta

type Story = StoryObj<typeof Label>

export const Default: Story = {
  render: function Render(args) {
    const id = useId()
    return (
      <Stack gap="sm">
        <Label {...args} htmlFor={id} />
        <Input id={id} type="email" placeholder="you@example.com" />
      </Stack>
    )
  },
  parameters: desc('Click the label to focus the linked input.'),
}

export const Composed: Story = {
  render: (args) => (
    <Field>
      <Label {...args} />
      <Input type="email" placeholder="you@example.com" />
    </Field>
  ),
  parameters: desc('Field supplies the shared identifier and the default label weight.'),
}
