import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconInfoCircle, IconTruck } from '@tabler/icons-react'

import { Accordion } from '@macrox-pro/minis'

const meta: Meta<typeof Accordion> = {
  parameters: {
    docs: {
      description: {
        component:
          'Accordion is a collapsible item set with single or multiple expansion reported through `onValueChange`. Panels share the Collapse markup with region semantics, and the chevron rotates with the state.',
      },
    },
  },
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

export const WithIcons: Story = {
  args: {
    defaultValue: 'details',
    items: [
      {
        value: 'details',
        title: 'Details',
        icon: <IconInfoCircle aria-hidden="true" />,
        content: 'Press a title to expand or collapse the section.',
      },
      {
        value: 'shipping',
        title: 'Shipping',
        icon: <IconTruck aria-hidden="true" />,
        content: 'Second section body.',
      },
    ],
  },
}
