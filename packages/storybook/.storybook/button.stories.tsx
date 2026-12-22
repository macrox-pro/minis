import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconDownload, IconPlus } from '@tabler/icons-react'

import { Button } from '@macrox-pro/minis'

const meta: Meta<typeof Button> = {
  parameters: {
    docs: {
      description: {
        component:
          'Button is the Actions group control with five variants and three sizes. `outline` is a transparent bordered fill, `loading` swaps the label for a spinner, and `Component` or `href` renders links.',
      },
    },
  },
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

export const Disabled: Story = { args: { disabled: true } }

export const AsAnchor: Story = { args: { Component: 'a', href: '#button' } }

export const DisabledAnchor: Story = { args: { Component: 'a', href: '#button', disabled: true } }

export const Stretched: Story = { args: { stretched: true } }

export const Loading: Story = { args: { loading: true } }

export const Before: Story = {
  args: { before: <IconPlus aria-hidden="true" />, children: 'Create' },
}

export const After: Story = {
  args: { after: <IconDownload aria-hidden="true" />, children: 'Download' },
}
