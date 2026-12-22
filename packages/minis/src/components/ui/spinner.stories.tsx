import type { Meta, StoryObj } from '@storybook/react-vite'

import { Spinner } from './spinner'
import { Stack } from './stack'

const meta: Meta<typeof Spinner> = {
  parameters: {
    docs: {
      description: {
        component: 'Spinner is an indeterminate activity indicator with control sizes.',
      },
    },
  },
  title: 'Feedback/Spinner',
  component: Spinner,
}

export default meta

type Story = StoryObj<typeof Spinner>

export const Default: Story = {}

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Colors: Story = {
  render: () => (
    <Stack direction="row" align="center">
      <Spinner color="accent" />
      <Spinner color="primary" />
      <Spinner color="muted" />
      <Spinner color="destructive" />
      <Spinner color="success" />
    </Stack>
  ),
}
