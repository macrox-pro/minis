import type { Meta, StoryObj } from '@storybook/react-vite'

import { Accordion } from './accordion'

const meta: Meta<typeof Accordion> = {
  title: 'Collections/Accordion',
  component: Accordion,
  args: { children: 'Accordion' },
}

export default meta

type Story = StoryObj<typeof Accordion>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
