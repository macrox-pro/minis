import type { Meta, StoryObj } from '@storybook/react-vite'

import { Code } from './code'
import { Prose } from './prose'

const meta: Meta<typeof Prose> = {
  parameters: {
    docs: {
      description: {
        component: 'Prose lays out long-form article blocks with a vertical rhythm on the spacing scale.',
      },
    },
  },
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
