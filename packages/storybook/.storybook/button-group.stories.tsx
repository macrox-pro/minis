import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconAlignCenter, IconAlignLeft, IconAlignRight, IconCheck, IconX } from '@tabler/icons-react'

import { Button, ButtonGroup } from '@macrox-pro/minis'

const meta: Meta<typeof ButtonGroup> = {
  parameters: {
    docs: {
      description: {
        component:
          'ButtonGroup joins Buttons into one control with shared corners, separators, and a focused z-lift. Orientation is horizontal or vertical.',
      },
    },
  },
  title: 'Actions/ButtonGroup',
  component: ButtonGroup,
}

export default meta

type Story = StoryObj<typeof ButtonGroup>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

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
  render: (args) => (
    <ButtonGroup {...args} aria-label="Text alignment">
      <Button aria-label="Align left">
        <IconAlignLeft aria-hidden="true" />
      </Button>
      <Button aria-label="Align center">
        <IconAlignCenter aria-hidden="true" />
      </Button>
      <Button aria-label="Align right">
        <IconAlignRight aria-hidden="true" />
      </Button>
    </ButtonGroup>
  ),
  parameters: desc(
    'Icon-only buttons form a toolbar segment. Label each button with `aria-label` and the group with `aria-label` on `ButtonGroup`.',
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
