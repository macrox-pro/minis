import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'

const icon = (
  <svg aria-hidden="true" viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="6" fill="currentColor" />
  </svg>
)

const meta: Meta<typeof Button> = {
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Button' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'outline', 'ghost', 'destructive'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    Component: { control: 'select', options: ['button', 'a'] },
  },
}

export default meta

type Story = StoryObj<typeof Button>

export const Default: Story = {}

export const Secondary: Story = { args: { variant: 'secondary' } }

export const Outline: Story = { args: { variant: 'outline' } }

export const Ghost: Story = { args: { variant: 'ghost' } }

export const Destructive: Story = { args: { variant: 'destructive' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Before: Story = { args: { before: icon } }

export const After: Story = { args: { after: icon } }

export const Disabled: Story = { args: { disabled: true } }

export const AsAnchor: Story = { args: { Component: 'a', href: '#button' } }

export const DisabledAnchor: Story = { args: { Component: 'a', href: '#button', disabled: true } }

export const Stretched: Story = { args: { stretched: true } }

export const Loading: Story = { args: { loading: true } }
