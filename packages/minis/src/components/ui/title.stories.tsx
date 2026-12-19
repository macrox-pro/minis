import type { Meta, StoryObj } from '@storybook/react-vite'

import { Title } from './title'

const meta: Meta<typeof Title> = {
  title: 'Typography/Title',
  component: Title,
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

export const Level1: Story = { args: { level: '1' } }

export const Level2: Story = {}

export const Level3: Story = { args: { level: '3' } }

export const Weight1: Story = { args: { weight: '1' } }

export const Weight2: Story = { args: { weight: '2' } }

export const Caps: Story = { args: { caps: true } }

export const NotPlain: Story = {
  args: { plain: false },
  parameters: {
    docs: {
      description: {
        story:
          'Under Tailwind preflight, plain={false} looks the same as Default because heading margins are already reset.',
      },
    },
  },
}

export const AsDiv: Story = { args: { level: '1', Component: 'div' } }
