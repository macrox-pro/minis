import type { Meta, StoryObj } from '@storybook/react-vite'

import { Code } from './code'

const meta: Meta<typeof Code> = {
  title: 'Typography/Code',
  component: Code,
  args: { children: 'const minis = true' },
}

export default meta

type Story = StoryObj<typeof Code>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
