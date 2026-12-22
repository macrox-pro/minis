import type { Meta, StoryObj } from '@storybook/react-vite'

import { Text } from '@macrox-pro/minis'

const meta: Meta<typeof Text> = {
  parameters: {
    docs: {
      description: {
        component:
          'Text renders the body text role with weight steps on any element through `Component`, a span by default. The margin is reset to zero and the color stays with the caller.',
      },
    },
  },
  title: 'Typography/Text',
  component: Text,
  args: { children: 'Body text' },
  argTypes: {
    weight: { control: 'inline-radio', options: ['1', '2', '3'] },
    caps: { control: 'boolean' },
    Component: { control: 'select', options: ['span', 'p'] },
  },
}

export default meta

type Story = StoryObj<typeof Text>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

const weights = ['1', '2', '3'] as const

export const Default: Story = {
  parameters: desc('The default: body size and line height at the regular weight on a span.'),
}

export const Weights: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-2)">
      {weights.map((weight) => (
        <Text key={weight} weight={weight}>
          Body text weight {weight}
        </Text>
      ))}
    </div>
  ),
  parameters: desc('The three weight steps: 1 is the boldest, 2 is semibold, and 3 (the default) is regular.'),
}

export const Weight1: Story = {
  args: { weight: '1' },
  parameters: desc('Weight 1 is the boldest step.'),
}

export const Weight2: Story = {
  args: { weight: '2' },
  parameters: desc('Weight 2 is the semibold step.'),
}

export const Caps: Story = {
  args: { caps: true },
  parameters: desc('`caps` uppercases the copy; the size and weight stay the same.'),
}

export const AsParagraph: Story = {
  args: {
    Component: 'p',
    children: 'First sentence of body copy. Second sentence continues the paragraph.',
  },
  parameters: desc('`Component="p"` renders the role as a paragraph for stand-alone copy; the margin stays zero.'),
}

export const Muted: Story = {
  args: { className: 'text-muted-foreground', children: 'Secondary copy that supports a primary value.' },
  parameters: desc('The component sets size, line height, and weight only; the muted color comes from a caller class.'),
}

export const Inline: Story = {
  render: () => (
    <p className="m-0 max-w-md">
      Ship to <Text weight="2">Ada Lovelace</Text>, 12 Baker Street, before <Text weight="2">Friday</Text>.
    </p>
  ),
  parameters: desc('As a span the role fits inside a sentence: inline emphasis through a weight step.'),
}

export const LongText: Story = {
  args: {
    Component: 'p',
    className: 'max-w-sm',
    children:
      'Orders ship within two business days. The tracking number appears as soon as the carrier scans the parcel, and delivery to a pick-up point costs the same as home delivery.',
  },
  parameters: desc('A paragraph that wraps across lines with the body line height.'),
}
