import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconVolume, IconVolumeOff } from '@tabler/icons-react'

import { Slider } from '@macrox-pro/minis'

const meta: Meta<typeof Slider> = {
  title: 'Forms/Slider',
  component: Slider,
  args: { 'aria-label': 'Volume', name: 'volume', defaultValue: 40, min: 0, max: 100 },
}

export default meta

type Story = StoryObj<typeof Slider>

export const Default: Story = {}

export const SizeSm: Story = { args: { size: 'sm' } }

export const SizeLg: Story = { args: { size: 'lg' } }

export const Disabled: Story = { args: { disabled: true } }

export const Stepped: Story = { args: { step: 10, defaultValue: 40 } }

export const WithIcons: Story = {
  render: () => (
    <div className="max-w-sm">
      <Slider
        aria-label="Volume"
        name="volume"
        defaultValue={40}
        min={0}
        max={100}
        before={<IconVolumeOff aria-hidden="true" />}
        after={<IconVolume aria-hidden="true" />}
      />
    </div>
  ),
}

export const RangeSlider: Story = {
  args: { 'aria-label': 'Price', name: 'price', defaultValue: [20, 80], min: 0, max: 100 },
}

export const RangeWithIcons: Story = {
  render: () => (
    <div className="max-w-sm">
      <Slider
        aria-label="Price"
        name="price"
        defaultValue={[20, 80]}
        min={0}
        max={100}
        before={<IconVolumeOff aria-hidden="true" />}
        after={<IconVolume aria-hidden="true" />}
      />
    </div>
  ),
}

export const SteppedRangeSlider: Story = {
  args: { 'aria-label': 'Price', name: 'price', defaultValue: [20, 80], min: 0, max: 100, step: 10 },
}
