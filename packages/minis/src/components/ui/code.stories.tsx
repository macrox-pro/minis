import type { Meta, StoryObj } from '@storybook/react-vite'

import { Code } from './code'
import { Text } from './text'

const meta: Meta<typeof Code> = {
  parameters: {
    docs: {
      description: {
        component:
          'Code renders inline code on a native code element: the smaller subheadline size and line height on a secondary fill with control corners. It is the inline role; block code with syntax highlighting is not part of it.',
      },
    },
  },
  title: 'Typography/Code',
  component: Code,
  args: { children: 'const minis = true' },
}

export default meta

type Story = StoryObj<typeof Code>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc(
    'A code fragment on the secondary fill with control corners. The kit sets size, line height, and background only.',
  ),
}

export const Inline: Story = {
  render: () => (
    <Text className="block max-w-md">
      Install the package with <Code>yarn add @macrox-pro/minis</Code> and import from <Code>@macrox-pro/minis</Code>.
    </Text>
  ),
  parameters: desc('The usual placement: a fragment inside body text, sized smaller than the text around it.'),
}

export const LongCode: Story = {
  render: () => (
    <p className="m-0 max-w-sm text-(length:--minis-font-size-text) leading-(--minis-line-height-text)">
      Run <Code>yarn workspace @macrox-pro/minis-storybook typecheck</Code> before every push.
    </p>
  ),
  parameters: desc('A long fragment wraps with the sentence like any inline text.'),
}
