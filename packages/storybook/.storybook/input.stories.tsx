import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconMail, IconSearch, IconX } from '@tabler/icons-react'

import { Input } from '@macrox-pro/minis'

const meta: Meta<typeof Input> = {
  title: 'Forms/Input',
  component: Input,
  args: { 'aria-label': 'Email', placeholder: 'Email', name: 'email' },
}

export default meta

type Story = StoryObj<typeof Input>

export const Default: Story = {}

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Disabled: Story = { args: { disabled: true, defaultValue: 'ada@example.com' } }

export const Before: Story = {
  args: {
    'aria-label': 'Email',
    name: 'email',
    placeholder: 'Email',
    before: <IconMail aria-hidden="true" />,
  },
}

export const After: Story = {
  args: {
    'aria-label': 'Search',
    name: 'search',
    placeholder: 'Search',
    before: <IconSearch aria-hidden="true" />,
    after: <IconX aria-hidden="true" />,
  },
}
