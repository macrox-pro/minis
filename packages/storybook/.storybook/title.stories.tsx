import type { Meta, StoryObj } from '@storybook/react-vite'

import { Title } from '@macrox-pro/minis'

const meta: Meta<typeof Title> = {
  title: 'Typography/Title',
  component: Title,
  parameters: {
    docs: {
      description: {
        component:
          'Title renders the section heading role in three levels. The element follows the level by default (h2, h3, h4); `weight` picks a weight step, `caps` uppercases, and `plain` (on by default) resets the margin. The color stays with the caller.',
      },
    },
  },
  args: { children: 'Title' },
  argTypes: {
    level: { control: 'inline-radio', options: ['1', '2', '3'] },
    weight: { control: 'inline-radio', options: ['1', '2', '3'] },
    caps: { control: 'boolean' },
    plain: { control: 'boolean' },
    Component: { control: 'select', options: ['h2', 'h3', 'h4', 'div'] },
  },
}

export default meta

type Story = StoryObj<typeof Title>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

const weights = ['1', '2', '3'] as const

export const Default: Story = {
  parameters: desc(
    'The defaults: level 2 on an h3 at the regular weight. Size and line height come from the title tokens.',
  ),
}

export const Levels: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-2)">
      <Title level="1">Title level 1</Title>
      <Title level="2">Title level 2</Title>
      <Title level="3">Title level 3</Title>
    </div>
  ),
  parameters: desc(
    'The three levels from the largest to the smallest. Each level keeps its own size and line height token.',
  ),
}

export const Level1: Story = {
  args: { level: '1' },
  parameters: desc('Level 1 is the largest title step and renders an h2 by default.'),
}

export const Level2: Story = {
  parameters: desc('Level 2 is the default step and renders an h3 by default.'),
}

export const Level3: Story = {
  args: { level: '3' },
  parameters: desc('Level 3 is the smallest title step and renders an h4 by default.'),
}

export const Weights: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-2)">
      {weights.map((weight) => (
        <Title key={weight} weight={weight}>
          Title weight {weight}
        </Title>
      ))}
    </div>
  ),
  parameters: desc(
    'The three weight steps on one level: 1 is the boldest, 2 is semibold, and 3 (the default) is regular.',
  ),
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

export const AsDiv: Story = {
  args: { level: '1', Component: 'div' },
  parameters: desc(
    '`Component` renders the role on another element while the level keeps its size. Use it when the heading level is managed elsewhere.',
  ),
}

export const Muted: Story = {
  args: { className: 'text-muted-foreground' },
  parameters: desc(
    'The component sets size, line height, weight, and margin only; the color comes from a caller class.',
  ),
}

export const LongText: Story = {
  args: {
    level: '1',
    className: 'max-w-sm',
    children: 'A long section title that wraps onto a second line when the column is narrow',
  },
  parameters: desc('Long copy wraps inside the line height of its level.'),
}
