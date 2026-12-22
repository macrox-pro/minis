import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Stack } from './stack'

const meta: Meta<typeof Stack> = {
  title: 'Layout/Stack',
  component: Stack,
  parameters: {
    docs: {
      description: {
        component:
          'Stack is the layout stack: column or row direction, four gap steps on the spacing scale, and alignment. It renders one div with data-slot stack and leaves sizing to the caller.',
      },
    },
  },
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
