import type { Meta, StoryObj } from '@storybook/react-vite'

import { Caption } from './caption'

const meta: Meta<typeof Caption> = {
  parameters: {
    docs: {
      description: {
        component: 'Caption renders the small annotation role in two levels on any element through `Component`.',
      },
    },
  },
  title: 'Typography/Caption',
  component: Caption,
  args: { children: 'Caption' },
  argTypes: {
    level: { control: 'inline-radio', options: ['1', '2'] },
    weight: { control: 'inline-radio', options: ['1', '2', '3'] },
    caps: { control: 'boolean' },
    Component: { control: 'select', options: ['span', 'p'] },
  },
}

export default meta

type Story = StoryObj<typeof Caption>

export const Level1: Story = {}

export const Level2: Story = { args: { level: '2' } }

export const Weight1: Story = { args: { weight: '1' } }

export const Weight2: Story = { args: { weight: '2' } }

export const Caps: Story = { args: { caps: true } }

export const AsP: Story = { args: { Component: 'p' } }
