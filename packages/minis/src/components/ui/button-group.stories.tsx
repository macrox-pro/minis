import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { ButtonGroup } from './button-group'

const meta: Meta<typeof ButtonGroup> = {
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
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const Vertical: Story = {
  render: (args) => (
    <ButtonGroup {...args} orientation="vertical">
      <Button variant="secondary">Day</Button>
      <Button variant="secondary">Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  ),
}

export const Stretched: Story = {
  render: (args) => (
    <ButtonGroup {...args} stretched>
      <Button variant="secondary">Cancel</Button>
      <Button>Save</Button>
    </ButtonGroup>
  ),
}
