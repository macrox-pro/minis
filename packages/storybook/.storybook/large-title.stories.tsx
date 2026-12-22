import type { Meta, StoryObj } from '@storybook/react-vite'

import { LargeTitle } from '@macrox-pro/minis'

const meta: Meta<typeof LargeTitle> = {
  title: 'Typography/LargeTitle',
  component: LargeTitle,
  parameters: {
    docs: {
      description: {
        component:
          'LargeTitle renders the largest display heading role on an h1. `weight` picks a weight step, `caps` uppercases, and `plain` (on by default) resets the margin. The color stays with the caller.',
      },
    },
  },
  args: { children: 'Large Title' },
  argTypes: {
    weight: { control: 'inline-radio', options: ['1', '2', '3'] },
    caps: { control: 'boolean' },
    plain: { control: 'boolean' },
    Component: { control: 'select', options: ['h1', 'h2'] },
  },
}

export default meta

type Story = StoryObj<typeof LargeTitle>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

const weights = ['1', '2', '3'] as const

export const Default: Story = {
  parameters: desc('The defaults: an h1 at the regular weight. Size and line height come from the large-title tokens.'),
}

export const Weights: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-2)">
      {weights.map((weight) => (
        <LargeTitle key={weight} weight={weight}>
          Large Title weight {weight}
        </LargeTitle>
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

export const AsH2: Story = {
  args: { Component: 'h2' },
  parameters: desc('`Component` renders the role on another element while the size stays the large-title size.'),
}

export const Muted: Story = {
  args: { className: 'text-muted-foreground' },
  parameters: desc(
    'The component sets size, line height, weight, and margin only; the color comes from a caller class.',
  ),
}

export const LongText: Story = {
  args: {
    className: 'max-w-sm',
    children: 'A long page title that wraps onto a second line when the column is narrow',
  },
  parameters: desc('Long copy wraps inside the line height of the role.'),
}
