import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Stack } from './stack'

const meta: Meta<typeof Stack> = {
  title: 'Layout/Stack',
  component: Stack,
  parameters: {
    docs: {
      description: {
        component:
          'Stack is the layout stack: column or row direction, four gap steps on the spacing scale, and alignment. It renders one div with data-slot stack and leaves sizing to the caller.',
      },
    },
  },
  argTypes: {
    direction: { control: 'inline-radio', options: ['column', 'row'] },
    gap: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end', 'stretch'] },
  },
}

export default meta

type Story = StoryObj<typeof Stack>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  render: (args) => (
    <Stack {...args}>
      <Button>One</Button>
      <Button variant="secondary">Two</Button>
      <Button variant="outline">Three</Button>
    </Stack>
  ),
  parameters: desc(
    'The defaults: a column with the medium gap and stretch alignment, so every child takes the full width.',
  ),
}

export const Row: Story = {
  render: (args) => (
    <Stack {...args} direction="row">
      <Button>One</Button>
      <Button variant="secondary">Two</Button>
      <Button variant="outline">Three</Button>
    </Stack>
  ),
  parameters: desc('`direction="row"` lines the children up horizontally with the same gap.'),
}

export const Gaps: Story = {
  render: () => (
    <Stack gap="lg" className="max-w-sm">
      {(['none', 'sm', 'md', 'lg'] as const).map((gap) => (
        <Stack key={gap} gap="sm">
          <span className="text-muted-foreground">gap: {gap}</span>
          <Stack direction="row" gap={gap}>
            <Button size="sm" variant="secondary">
              A
            </Button>
            <Button size="sm" variant="secondary">
              B
            </Button>
            <Button size="sm" variant="secondary">
              C
            </Button>
          </Stack>
        </Stack>
      ))}
    </Stack>
  ),
  parameters: desc(
    'The four gap steps: `none` puts the children together, and `sm`, `md` (default), and `lg` take the second, third, and fourth spacing units.',
  ),
}

export const Alignments: Story = {
  render: () => (
    <Stack gap="lg" className="max-w-sm">
      {(['start', 'center', 'end', 'stretch'] as const).map((align) => (
        <Stack key={align} gap="sm">
          <span className="text-muted-foreground">align: {align}</span>
          <Stack direction="row" align={align} className="h-16 rounded-surface bg-secondary">
            <Button size="sm" variant="outline">
              Button
            </Button>
            <span className="self-auto text-muted-foreground">Text</span>
          </Stack>
        </Stack>
      ))}
    </Stack>
  ),
  parameters: desc(
    'Cross-axis alignment: `start`, `center`, and `end` place the children along the other axis, and `stretch` (the default) lets a child without its own cross size fill the stack. In the default column that means full-width children.',
  ),
}

export const Nested: Story = {
  render: () => (
    <Stack gap="md" className="max-w-sm rounded-surface bg-surface p-(--minis-space-4)">
      <span className="font-(weight:--minis-font-weight-2)">Shipping address</span>
      <Stack direction="row" gap="sm" align="center">
        <Button size="sm">Save</Button>
        <Button size="sm" variant="ghost">
          Cancel
        </Button>
      </Stack>
      <Stack gap="sm">
        <span className="text-muted-foreground">Line one</span>
        <span className="text-muted-foreground">Line two</span>
      </Stack>
    </Stack>
  ),
  parameters: desc('Stacks compose: a row of actions inside a column inside a padded surface block.'),
}
