import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button, Stack, Surface } from '@macrox-pro/minis'
import { desc } from '../src/story'

const meta: Meta<typeof Stack> = {
  title: 'Layout/Stack',
  component: Stack,
  parameters: {
    docs: {
      description: {
        component:
          'Stack is the layout stack: column or row direction, four gap steps on the spacing scale, alignment, and optional main-axis distribution with `justify="between"`. It renders one div with data-slot stack and leaves sizing to the caller. Omitting `justify` preserves the original layout exactly.',
      },
    },
  },
  argTypes: {
    direction: { control: 'inline-radio', options: ['column', 'row'] },
    gap: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end', 'stretch'] },
    justify: { control: 'inline-radio', options: ['between'] },
  },
}

export default meta

type Story = StoryObj<typeof Stack>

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
          <Surface variant="subtle" className="h-16 border-0">
            <Stack direction="row" align={align} className="h-full">
              <Button size="sm" variant="outline">
                Button
              </Button>
              <span className="self-auto text-muted-foreground">Text</span>
            </Stack>
          </Surface>
        </Stack>
      ))}
    </Stack>
  ),
  parameters: desc(
    'Cross-axis alignment: `start`, `center`, and `end` place the children along the other axis, and `stretch` (the default) lets a child without its own cross size fill the stack. In the default column that means full-width children.',
  ),
}

export const Between: Story = {
  render: () => (
    <Stack gap="lg" className="max-w-sm">
      <Surface className="border-0 p-space-4">
        <Stack direction="row" align="center" gap="sm" justify="between">
          <span className="font-weight-2">Shipping address</span>
          <Button size="sm" variant="outline">
            Edit
          </Button>
        </Stack>
      </Surface>
      <Surface className="h-32 border-0 p-space-4">
        <Stack justify="between" className="h-full">
          <span className="text-muted-foreground">Top of the column</span>
          <span className="text-muted-foreground">Bottom of the column</span>
        </Stack>
      </Surface>
    </Stack>
  ),
  parameters: desc(
    '`justify="between"` distributes children to opposite ends of the main axis: left and right in a row, top and bottom in a column. It has no effect until the stack has spare space and leaves semantics and focus order unchanged.',
  ),
}

export const Nested: Story = {
  render: () => (
    <Surface className="max-w-sm border-0 p-space-4">
      <Stack gap="md">
        <span className="font-weight-2">Shipping address</span>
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
    </Surface>
  ),
  parameters: desc('Stacks compose: a row of actions inside a column inside a padded Surface block.'),
}
