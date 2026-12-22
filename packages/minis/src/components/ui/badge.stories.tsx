import type { Meta, StoryObj } from '@storybook/react-vite'

import { Badge } from './badge'
import { Cell } from './cell'

const meta: Meta<typeof Badge> = {
  parameters: {
    docs: {
      description: {
        component:
          'Badge is a small count or dot marker with the new and prominent modes. Counts clamp through `max` and render in three sizes; the dot type hides the text.',
      },
    },
  },
  title: 'Display/Badge',
  component: Badge,
  args: { children: 3 },
  argTypes: {
    mode: { control: 'inline-radio', options: ['new', 'prominent'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['count', 'dot'] },
    max: { control: 'number' },
  },
}

export default meta

type Story = StoryObj<typeof Badge>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc(
    'A count badge in the default `new` mode and medium size: primary fill, round pill, tabular digits.',
  ),
}

export const Prominent: Story = {
  args: { mode: 'prominent', children: 8 },
  parameters: desc('`mode="prominent"` switches the fill to the destructive color for counts that need attention.'),
}

export const Overflow: Story = {
  args: { children: 120, max: 99 },
  parameters: desc(
    '`max` clamps a numeric count: 120 renders as `99+`. A count at or below the maximum and non-numeric children render as given.',
  ),
}

export const Label: Story = {
  args: { children: 'New' },
  parameters: desc('Text works as well as a number: the pill grows with its content and keeps the minimum size width.'),
}

export const Dot: Story = {
  args: { type: 'dot', 'aria-label': 'Unread' },
  parameters: desc(
    '`type="dot"` renders a bare dot without text; the minimum width is dropped. Name it through `aria-label` when it carries meaning.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-(--minis-space-4)">
      <Badge size="sm">3</Badge>
      <Badge size="md">3</Badge>
      <Badge size="lg">3</Badge>
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. Height and minimum width follow the icon size tokens.',
  ),
}

export const SizeSm: Story = {
  args: { size: 'sm' },
  parameters: desc('The small size: a shorter pill with the smaller caption text.'),
}

export const SizeLg: Story = {
  args: { size: 'lg' },
  parameters: desc('The large size: a taller pill; the text size stays the medium caption.'),
}

export const Modes: Story = {
  render: () => (
    <div className="flex items-center gap-(--minis-space-4)">
      <Badge mode="new">3</Badge>
      <Badge mode="prominent">3</Badge>
      <Badge type="dot" mode="new" aria-label="New" />
      <Badge type="dot" mode="prominent" aria-label="Alert" />
    </div>
  ),
  parameters: desc(
    'Both modes as a count and as a dot: `new` fills with the primary color, `prominent` with the destructive color.',
  ),
}

export const DotSizes: Story = {
  render: () => (
    <div className="flex items-center gap-(--minis-space-4)">
      <Badge type="dot" size="sm" aria-label="Small" />
      <Badge type="dot" size="md" aria-label="Medium" />
      <Badge type="dot" size="lg" aria-label="Large" />
    </div>
  ),
  parameters: desc('The dot grows with `size` across the same three steps as the count pill.'),
}

export const BesideRow: Story = {
  render: () => <Cell after={<Badge mode="prominent">2</Badge>}>Notifications</Cell>,
  parameters: desc('The usual placement: a prominent count in the `after` slot of a Cell.'),
}

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-(--minis-space-4)">
      <div className="flex items-center gap-(--minis-space-4)">
        <Badge>3</Badge>
        <Badge mode="prominent">8</Badge>
        <Badge max={99}>120</Badge>
        <Badge>New</Badge>
        <Badge type="dot" aria-label="Unread" />
      </div>
      <div className="flex items-center gap-(--minis-space-4)">
        <Badge size="sm">3</Badge>
        <Badge size="lg">3</Badge>
        <Badge type="dot" size="lg" mode="prominent" aria-label="Alert" />
      </div>
    </div>
  ),
  parameters: desc('Every state in one place: both modes, a clamped count, a text label, the dot, and the size steps.'),
}
