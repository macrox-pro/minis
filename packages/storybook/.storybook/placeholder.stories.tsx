import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconPhoto } from '@tabler/icons-react'

import { Button, Placeholder } from '@macrox-pro/minis'

const meta: Meta<typeof Placeholder> = {
  parameters: {
    docs: {
      description: {
        component:
          'Placeholder is a centered block for a surface that has nothing to show yet: a visual passed as children, a level-three title `header`, a `description`, and an optional `action`. The visual and the description render muted.',
      },
    },
  },
  title: 'Feedback/Placeholder',
  component: Placeholder,
  argTypes: {
    children: { control: false },
    header: { control: 'text' },
    description: { control: 'text' },
    action: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof Placeholder>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  args: {
    header: 'No saved items',
    description: 'Items you save will appear here.',
    action: <Button size="sm">Browse catalog</Button>,
    children: (
      <svg aria-hidden="true" viewBox="0 0 48 48" className="size-avatar-lg">
        <circle cx="24" cy="24" r="18" fill="currentColor" opacity="0.2" />
      </svg>
    ),
  },
  parameters: desc(
    'A custom visual passed as children above the title, a description, and an action. The visual column takes the muted color.',
  ),
}

export const WithIcon: Story = {
  args: {
    header: 'No saved items',
    description: 'Items you save will appear here.',
    action: <Button size="sm">Browse catalog</Button>,
    children: <IconPhoto aria-hidden="true" className="size-avatar-lg" />,
  },
  parameters: desc('The children can be an icon: it inherits the muted color of the visual column.'),
}

export const WithoutVisual: Story = {
  args: {
    header: 'No saved items',
    description: 'Items you save will appear here.',
    action: <Button size="sm">Browse catalog</Button>,
  },
  parameters: desc('Without children no visual column renders; the title starts the block.'),
}

export const WithoutAction: Story = {
  args: {
    header: 'Coming soon',
    description: 'This section is under construction.',
    children: <IconPhoto aria-hidden="true" className="size-avatar-lg" />,
  },
  parameters: desc('Header and description with a visual and no action.'),
}

export const HeaderOnly: Story = {
  args: { header: 'Nothing selected' },
  parameters: desc('A single header: no visual and no description.'),
}

export const AllStates: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-(--minis-space-4)">
      <Placeholder className="rounded-surface bg-surface" header="Header only" />
      <Placeholder
        className="rounded-surface bg-surface"
        header="Header and description"
        description="A longer description explains what will appear here later."
      />
      <Placeholder className="rounded-surface bg-surface" header="With visual" description="An icon above the copy.">
        <IconPhoto aria-hidden="true" className="size-avatar-lg" />
      </Placeholder>
      <Placeholder
        className="rounded-surface bg-surface"
        header="Full"
        description="Visual, header, description, and action."
        action={<Button size="sm">Browse catalog</Button>}
      >
        <IconPhoto aria-hidden="true" className="size-avatar-lg" />
      </Placeholder>
    </div>
  ),
  parameters: desc(
    'Every state in one place: header only, header with description, with a visual, and the full set with an action. The rounded surface is the story canvas.',
  ),
}
