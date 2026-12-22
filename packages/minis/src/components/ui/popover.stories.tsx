import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Popover } from './popover'

const meta: Meta<typeof Popover> = {
  parameters: {
    docs: {
      description: {
        component:
          'Popover is a click-open surface following the Floating UI popover recipe: it opens on trigger press, closes on Escape and an outside press, and traps focus non-modally. `placement` defaults to `bottom-start`, and the content animates inside the positioned element.',
      },
    },
  },
  title: 'Overlays/Popover',
  component: Popover,
}

export default meta

type Story = StoryObj<typeof Popover>

export const Default: Story = {
  args: {
    trigger: <Button>Open popover</Button>,
    children: 'Popover content. Click outside or press Escape to close.',
  },
}
