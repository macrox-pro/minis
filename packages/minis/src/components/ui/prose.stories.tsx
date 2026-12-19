import type { Meta, StoryObj } from '@storybook/react-vite'

import { Prose } from './prose'

const meta: Meta<typeof Prose> = {
  title: 'Typography/Prose',
  component: Prose,
  args: { children: 'Article body' },
}

export default meta

type Story = StoryObj<typeof Prose>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
