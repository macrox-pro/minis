import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconAlignCenter, IconAlignLeft, IconAlignRight, IconCheck, IconX } from '@tabler/icons-react'
import { useState } from 'react'

import { Button, ButtonGroup } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof ButtonGroup> = {
  parameters: {
    docs: {
      description: {
        component:
          'ButtonGroup joins Buttons into one control with shared corners, separators, and a focused z-lift. Orientation is horizontal or vertical. `toggleMode="single"` or `toggleMode="multiple"` opts into managed toggle buttons with unique string values, `value`/`defaultValue`/`onValueChange`, and `aria-pressed`; ordinary groups remain layout-only.',
      },
    },
  },
  title: 'Actions/ButtonGroup',
  component: ButtonGroup,
}

export default meta

type Story = StoryObj<typeof ButtonGroup>

export const Default: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secondary">Cancel</Button>
      <Button>Save</Button>
    </ButtonGroup>
  ),
  parameters: desc(
    'A horizontal pair: the outer corners stay rounded, the inner edges collapse, and a one-pixel separator divides the buttons.',
  ),
}

export const Vertical: Story = {
  render: (args) => (
    <ButtonGroup {...args} orientation="vertical">
      <Button variant="secondary">Day</Button>
      <Button variant="secondary">Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  ),
  parameters: desc('`orientation="vertical"` stacks the buttons; the separator becomes horizontal.'),
}

export const Stretched: Story = {
  render: (args) => (
    <ButtonGroup {...args} stretched>
      <Button variant="secondary">Cancel</Button>
      <Button>Save</Button>
    </ButtonGroup>
  ),
  parameters: desc('`stretched` fills the container width and shares it between the buttons.'),
}

export const WithIcons: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secondary" before={<IconX aria-hidden="true" />}>
        Cancel
      </Button>
      <Button before={<IconCheck aria-hidden="true" />}>Save</Button>
    </ButtonGroup>
  ),
  parameters: desc('Buttons keep their `before` and `after` slots inside the group.'),
}

export const IconOnly: Story = {
  render: function IconOnlyGroup() {
    const [value, setValue] = useState<string | null>('left')
    return (
      <ButtonGroup toggleMode="single" value={value} onValueChange={setValue} aria-label="Text alignment">
        <Button value="left" aria-label="Align left" variant="secondary" className="size-control-md p-0">
          <IconAlignLeft aria-hidden="true" />
        </Button>
        <Button value="center" aria-label="Align center" variant="secondary" className="size-control-md p-0">
          <IconAlignCenter aria-hidden="true" />
        </Button>
        <Button value="right" aria-label="Align right" variant="secondary" className="size-control-md p-0">
          <IconAlignRight aria-hidden="true" />
        </Button>
      </ButtonGroup>
    )
  },
  parameters: desc(
    'Controlled single-selection icon-only toolbar segments with literal `size-control-md p-0` square hit targets and one caller icon each. Label each button with `aria-label` and the group with `aria-label`; the pressed segment reports `aria-pressed` and clicking it again clears the selection.',
  ),
}

export const Multiple: Story = {
  render: function MultipleGroup() {
    const [value, setValue] = useState<readonly string[]>(['bold'])
    return (
      <ButtonGroup toggleMode="multiple" value={value} onValueChange={setValue} aria-label="Formatting">
        <Button value="bold" variant="secondary">
          Bold
        </Button>
        <Button value="italic" variant="secondary">
          Italic
        </Button>
        <Button value="underline" variant="secondary" disabled>
          Underline
        </Button>
      </ButtonGroup>
    )
  },
  parameters: desc(
    'Controlled `toggleMode="multiple"`: each value toggles independently and preserves insertion order; a disabled member keeps its place and does not toggle. Buttons remain separate native Tab stops with Space and Enter activation and no radio semantics.',
  ),
}

export const WithDisabled: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secondary">Retry</Button>
      <Button variant="secondary" disabled>
        Skip
      </Button>
      <Button>Continue</Button>
    </ButtonGroup>
  ),
  parameters: desc('A disabled member keeps its place and the shared corners; only that button dims.'),
}
