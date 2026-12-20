import type { Meta, StoryObj } from '@storybook/react-vite'

import { Spinner } from './spinner'

const ring = (
  <svg aria-hidden="true" className="animate-spin" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.25" />
    <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
)

const meta: Meta<typeof Spinner> = {
  title: 'Feedback/Spinner',
  component: Spinner,
  args: { children: ring, 'aria-label': 'Loading' },
}

export default meta

type Story = StoryObj<typeof Spinner>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }
