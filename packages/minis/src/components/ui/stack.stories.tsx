import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Stack } from './stack'

const meta: Meta<typeof Stack> = {
  title: 'Layout/Stack',
  component: Stack,
  argTypes: {
    direction: { control: 'inline-radio', options: ['column', 'row'] },
    gap: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end', 'stretch'] },
  },
}

export default meta

type Story = StoryObj<typeof Stack>

export const Default: Story = {
  render: (args) => (
    <Stack {...args}>
      <Button>One</Button>
      <Button variant="secondary">Two</Button>
      <Button variant="outline">Three</Button>
    </Stack>
  ),
}

export const Row: Story = { ...Default, args: { direction: 'row' } }

export const GapSm: Story = { ...Default, args: { gap: 'sm' } }

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
