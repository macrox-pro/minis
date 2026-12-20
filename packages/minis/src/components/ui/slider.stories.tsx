import type { Meta, StoryObj } from '@storybook/react-vite'

import { Slider } from './slider'

const meta: Meta<typeof Slider> = {
  title: 'Forms/Slider',
  component: Slider,
  args: { 'aria-label': 'Volume', name: 'volume', defaultValue: 40, min: 0, max: 100 },
}

export default meta

type Story = StoryObj<typeof Slider>

export const Default: Story = {}

export const CustomClass: Story = { args: { className: 'text-muted-foreground' } }

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Disabled: Story = { args: { disabled: true } }
