import type { Meta, StoryObj } from '@storybook/react-vite'

import { Headline } from './headline'

const meta: Meta<typeof Headline> = {
  title: 'Typography/Headline',
  component: Headline,
  args: { children: 'Headline' },
  argTypes: {
    weight: { control: 'inline-radio', options: ['1', '2', '3'] },
    caps: { control: 'boolean' },
    plain: { control: 'boolean' },
    Component: { control: 'select', options: ['h5', 'h3'] },
  },
}

export default meta

type Story = StoryObj<typeof Headline>

export const Default: Story = {}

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

export const AsH3: Story = { args: { Component: 'h3' } }
