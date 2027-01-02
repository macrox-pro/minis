import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCheck, IconX } from '@tabler/icons-react'

import { Button, ButtonGroup } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof ButtonGroup> = {
  parameters: {
    docs: {
      description: {
        component:
          'ButtonGroup joins action Buttons into one control with shared corners, separators, and a focused z-lift. Orientation is horizontal or vertical. Nested groups stay independent and only join their own direct Buttons.',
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

export const Nested: Story = {
  render: () => (
    <ButtonGroup aria-label="Editor commands" className="gap-space-2">
      <ButtonGroup aria-label="History">
        <Button variant="secondary">Undo</Button>
        <Button>Redo</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Clipboard" orientation="vertical">
        <Button variant="secondary">Copy</Button>
        <Button>Paste</Button>
      </ButtonGroup>
    </ButtonGroup>
  ),
  parameters: desc(
    'A parent group can contain independently labelled horizontal and vertical groups. Each child joins only its direct action Buttons, while the parent gap separates the group blocks.',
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
