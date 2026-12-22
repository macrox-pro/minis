import type { Meta, StoryObj } from '@storybook/react-vite'

import { Text } from './text'

const meta: Meta<typeof Text> = {
  parameters: {
    docs: {
      description: {
        component: 'Text renders the body text role with weight steps on any element through `Component`.',
      },
    },
  },
  title: 'Typography/Text',
  component: Text,
  args: { children: 'Body text' },
  argTypes: {
    weight: { control: 'inline-radio', options: ['1', '2', '3'] },
    caps: { control: 'boolean' },
    Component: { control: 'select', options: ['span', 'p'] },
  },
}

export default meta

type Story = StoryObj<typeof Text>

export const Default: Story = {}

export const Weight1: Story = { args: { weight: '1' } }

export const Weight2: Story = { args: { weight: '2' } }

export const Caps: Story = { args: { caps: true } }

export const AsParagraph: Story = {
  args: {
    Component: 'p',
    children: 'First sentence of body copy. Second sentence continues the paragraph.',
  },
}
