import type { Meta, StoryObj } from '@storybook/react-vite'

import { Subheadline } from './subheadline'

const meta: Meta<typeof Subheadline> = {
  title: 'Typography/Subheadline',
  component: Subheadline,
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

export const Level1: Story = {}

export const Level2: Story = { args: { level: '2' } }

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

export const AsP: Story = { args: { Component: 'p' } }
