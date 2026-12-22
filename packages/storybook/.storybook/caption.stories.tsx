import type { Meta, StoryObj } from '@storybook/react-vite'

import { Caption } from '@macrox-pro/minis'

const meta: Meta<typeof Caption> = {
  parameters: {
    docs: {
      description: {
        component:
          'Caption renders the small annotation role in two levels on any element through `Component`, a span by default. `weight` picks a weight step, `caps` uppercases, the margin is reset to zero, and the color stays with the caller.',
      },
    },
  },
  title: 'Typography/Caption',
  component: Caption,
  args: { children: 'Caption' },
  argTypes: {
    level: { control: 'inline-radio', options: ['1', '2'] },
    weight: { control: 'inline-radio', options: ['1', '2', '3'] },
    caps: { control: 'boolean' },
    Component: { control: 'select', options: ['span', 'p'] },
  },
}

export default meta

type Story = StoryObj<typeof Caption>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

const weights = ['1', '2', '3'] as const

export const Level1: Story = {
  parameters: desc('The defaults: level 1 on a span at the regular weight. Level 1 is the larger caption step.'),
}

export const Level2: Story = {
  args: { level: '2' },
  parameters: desc('Level 2 is the smallest text step in the kit.'),
}

export const Levels: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-2)">
      <Caption level="1">Caption level 1</Caption>
      <Caption level="2">Caption level 2</Caption>
    </div>
  ),
  parameters: desc('The two levels side by side. Each keeps its own size and line height token.'),
}

export const Weights: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-2)">
      {weights.map((weight) => (
        <Caption key={weight} weight={weight}>
          Caption weight {weight}
        </Caption>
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
  args: { caps: true, children: 'Updated 5 minutes ago' },
  parameters: desc('`caps` uppercases the copy, a common treatment for labels and timestamps.'),
}

export const AsP: Story = {
  args: { Component: 'p' },
  parameters: desc('`Component` renders the role as a paragraph; the margin stays zero.'),
}

export const Muted: Story = {
  args: { className: 'text-muted-foreground', children: 'Updated 5 minutes ago' },
  parameters: desc(
    'The component sets size, line height, weight, and margin only; the muted color comes from a caller class.',
  ),
}
