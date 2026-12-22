import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Tooltip } from './tooltip'

const meta: Meta<typeof Tooltip> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tooltip follows the Floating UI tooltip recipe: it opens on mouse hover and keyboard focus, ignores touch, and closes on trigger click, Escape, and an outside press. `placement` defaults to `top`, `delay` to `0`, and the trigger gains `aria-describedby`.',
      },
    },
  },
  title: 'Overlays/Tooltip',
  component: Tooltip,
}

export default meta

type Story = StoryObj<typeof Tooltip>

export const Default: Story = {
  args: {
    trigger: <Button variant="secondary">Hover or focus</Button>,
    content: 'Tooltip hint',
  },
}
