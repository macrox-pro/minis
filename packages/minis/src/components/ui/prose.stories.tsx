import type { Meta, StoryObj } from '@storybook/react-vite'

import { Code } from './code'
import { Prose } from './prose'

const meta: Meta<typeof Prose> = {
  title: 'Typography/Prose',
  component: Prose,
}

export default meta

type Story = StoryObj<typeof Prose>

export const Default: Story = {
  render: (args) => (
    <Prose {...args}>
      <h1>Article title</h1>
      <p>
        Article body with <Code>inline code</Code>.
      </p>
      <p>A second paragraph for rhythm review.</p>
    </Prose>
  ),
}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
