import type { Meta, StoryObj } from '@storybook/react-vite'

import { Section } from './section'

const meta: Meta<typeof Section> = {
  title: 'Collections/Section',
  component: Section,
  args: { children: 'Section' },
}

export default meta

type Story = StoryObj<typeof Section>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }
