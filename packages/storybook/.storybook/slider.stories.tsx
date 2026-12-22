import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconVolume, IconVolumeOff } from '@tabler/icons-react'
import type { ComponentType } from 'react'

import { Slider } from '@macrox-pro/minis'
import type { SliderSingleProps } from '@macrox-pro/minis'

/**
 * Storybook types the meta `component` slot against one args shape, which a
 * two-signature Slider union cannot satisfy. The stories declare the merged
 * args shape explicitly, keep both modes type-checkable per story, and widen
 * the component slot to that merged shape at this boundary only.
 */
type SliderArgs = Omit<SliderSingleProps, 'value' | 'defaultValue' | 'onValueChange'> & {
  value?: number | readonly [number, number]
  defaultValue?: number | readonly [number, number]
  onValueChange?: ((value: number) => void) | ((value: [number, number]) => void)
}

const sliderComponent = Slider as unknown as ComponentType<SliderArgs>

const meta: Meta<SliderArgs> = {
  parameters: {
    docs: {
      description: {
        component:
          'Slider draws the kit track over native range inputs. A scalar value renders one thumb reporting `onValueChange` with a number plus the native `onChange`; a `[start, end]` pair renders two thumbs sharing `name` and reports the pair, wired through `Controller`.',
      },
    },
  },
  title: 'Forms/Slider',
  component: sliderComponent,
  args: { 'aria-label': 'Volume', name: 'volume', defaultValue: 40, min: 0, max: 100 },
}

export default meta

type Story = StoryObj<typeof meta>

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
