import type { Meta, StoryObj } from '@storybook/react-vite'

import { Radio } from './radio'

const meta: Meta<typeof Radio> = {
  title: 'Forms/Radio',
  component: Radio,
  args: { name: 'plan', value: 'free' },
}

export default meta

type Story = StoryObj<typeof Radio>

export const Default: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <label className="inline-flex items-center gap-2">
        <Radio {...args} defaultChecked />
        Free plan
      </label>
      <label className="inline-flex items-center gap-2">
        <Radio {...args} value="pro" />
        Pro plan
      </label>
    </div>
  ),
}

export const SizeSm: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Radio {...args} size="sm" />
      Small radio
    </label>
  ),
}

export const SizeLg: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Radio {...args} size="lg" />
      Large radio
    </label>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <label className="inline-flex items-center gap-2">
      <Radio {...args} disabled defaultChecked />
      Disabled plan
    </label>
  ),
}
