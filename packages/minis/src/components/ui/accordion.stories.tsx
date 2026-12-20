import type { Meta, StoryObj } from '@storybook/react-vite'

import { Accordion } from './accordion'

const meta: Meta<typeof Accordion> = {
  title: 'Collections/Accordion',
  component: Accordion,
}

export default meta

type Story = StoryObj<typeof Accordion>

export const Default: Story = {
  args: {
    defaultValue: 'details',
    items: [
      { value: 'details', title: 'Details', content: 'Press a title to expand or collapse the section.' },
      { value: 'shipping', title: 'Shipping', content: 'Second section body.' },
    ],
  },
}

export const Multiple: Story = {
  args: {
    type: 'multiple',
    defaultValue: ['details'],
    items: [
      { value: 'details', title: 'Details', content: 'Multiple sections can stay open.' },
      { value: 'shipping', title: 'Shipping', content: 'Open this one too.' },
    ],
  },
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
