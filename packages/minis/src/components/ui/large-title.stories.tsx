import type { Meta, StoryObj } from '@storybook/react-vite'

import { LargeTitle } from './large-title'

const meta: Meta<typeof LargeTitle> = {
  title: 'Typography/LargeTitle',
  component: LargeTitle,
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

export const AsH2: Story = { args: { Component: 'h2' } }
