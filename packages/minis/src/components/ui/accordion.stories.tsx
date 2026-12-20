import type { Meta, StoryObj } from '@storybook/react-vite'

import { Accordion } from './accordion'

const meta: Meta<typeof Accordion> = {
  title: 'Collections/Accordion',
  component: Accordion,
}

export default meta

type Story = StoryObj<typeof Accordion>

export const Default: Story = {
  render: (args) => (
    <Accordion {...args}>
      <button type="button">Details</button>
      <p>Caller-composed accordion body.</p>
    </Accordion>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
