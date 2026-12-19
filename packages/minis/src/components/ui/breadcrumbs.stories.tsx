import type { Meta, StoryObj } from '@storybook/react-vite'

import { Breadcrumbs } from './breadcrumbs'

const meta: Meta<typeof Breadcrumbs> = {
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
  args: { children: 'Home' },
}

export default meta

type Story = StoryObj<typeof Breadcrumbs>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
