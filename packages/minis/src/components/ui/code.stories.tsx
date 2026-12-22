import type { Meta, StoryObj } from '@storybook/react-vite'

import { Code } from './code'

const meta: Meta<typeof Code> = {
  parameters: {
    docs: {
      description: {
        component: 'Code renders inline code with a secondary fill on any element through `Component`.',
      },
    },
  },
  title: 'Typography/Code',
  component: Code,
  args: { children: 'const minis = true' },
}

export default meta

type Story = StoryObj<typeof Code>

export const Default: Story = {}
