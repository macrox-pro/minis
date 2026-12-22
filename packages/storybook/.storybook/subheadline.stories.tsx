import type { Meta, StoryObj } from '@storybook/react-vite'

import { Subheadline } from '@macrox-pro/minis'

const meta: Meta<typeof Subheadline> = {
  title: 'Typography/Subheadline',
  component: Subheadline,
  parameters: {
    docs: {
      description: {
        component:
          'Subheadline renders the supporting copy role in two levels on an h6. `weight` picks a weight step, `caps` uppercases, and `plain` (on by default) resets the margin. The color stays with the caller.',
      },
    },
  },
  args: { children: 'Subheadline' },
  argTypes: {
    level: { control: 'inline-radio', options: ['1', '2'] },
    weight: { control: 'inline-radio', options: ['1', '2', '3'] },
    caps: { control: 'boolean' },
    plain: { control: 'boolean' },
    Component: { control: 'select', options: ['h6', 'p'] },
  },
}

export default meta

type Story = StoryObj<typeof Subheadline>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

const weights = ['1', '2', '3'] as const

export const Level1: Story = {
  parameters: desc('The defaults: level 1 on an h6 at the regular weight. Level 1 is the larger supporting step.'),
}

export const Level2: Story = {
  args: { level: '2' },
  parameters: desc('Level 2 is the smaller supporting step.'),
}

export const Levels: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-2)">
      <Subheadline level="1">Subheadline level 1</Subheadline>
      <Subheadline level="2">Subheadline level 2</Subheadline>
    </div>
  ),
  parameters: desc('The two levels side by side. Each keeps its own size and line height token.'),
}

export const Weights: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-2)">
      {weights.map((weight) => (
        <Subheadline key={weight} weight={weight}>
          Subheadline weight {weight}
        </Subheadline>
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

export const NotPlain: Story = {
  args: { plain: false },
  parameters: desc(
    '`plain={false}` drops the margin reset. Under the Tailwind preflight the heading margin is already zero, so it looks the same as the default.',
  ),
}

export const AsP: Story = {
  args: { Component: 'p' },
  parameters: desc(
    '`Component` renders the role on a paragraph. The kit uses this role for secondary copy such as accordion bodies and timeline descriptions.',
  ),
}

export const Muted: Story = {
  args: { className: 'text-muted-foreground' },
  parameters: desc(
    'The component sets size, line height, weight, and margin only; the color comes from a caller class.',
  ),
}
