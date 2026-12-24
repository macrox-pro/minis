import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconVolume, IconVolumeOff } from '@tabler/icons-react'
import type { ComponentType } from 'react'
import { useState } from 'react'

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
          'Slider draws the kit track over native range inputs. A scalar value renders one thumb reporting `onValueChange` with a number plus the native `onChange`; a `[start, end]` pair renders two thumbs sharing `name` and reports the pair. Both modes wire their value through `Controller` per `docs/forms.md`.',
      },
    },
  },
  title: 'Forms/Slider',
  component: sliderComponent,
  args: { 'aria-label': 'Volume', name: 'volume', defaultValue: 40, min: 0, max: 100 },
  argTypes: {
    before: { control: false },
    after: { control: false },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
}

export default meta

type Story = StoryObj<typeof meta>

/** Story-level description rendered under the story title on the Docs page. */
const desc = (story: string) => ({ docs: { description: { story } } })

export const Default: Story = {
  parameters: desc(
    'One thumb on a 4px track with a filled range from the start. The native range input stays the keyboard and form control; drag the thumb or focus it and use the arrow keys.',
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col justify-center gap-4">
      <Slider aria-label="Small" size="sm" defaultValue={30} />
      <Slider aria-label="Medium" size="md" defaultValue={50} />
      <Slider aria-label="Large" size="lg" defaultValue={70} />
    </div>
  ),
  parameters: desc(
    'Three sizes: `sm`, `md` (default), and `lg`. The row height and thumb size follow the size step; the track stays 4px.',
  ),
}

export const SizeSm: Story = {
  args: { size: 'sm' },
  parameters: desc('The small size: a shorter row with a smaller thumb.'),
}

export const SizeLg: Story = {
  args: { size: 'lg' },
  parameters: desc('The large size: a taller row with a larger thumb.'),
}

export const States: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col justify-center gap-4">
      <Slider aria-label="Default" defaultValue={40} />
      <Slider aria-label="At minimum" defaultValue={0} />
      <Slider aria-label="At maximum" defaultValue={100} />
      <Slider aria-label="Disabled" defaultValue={40} disabled />
    </div>
  ),
  parameters: desc(
    'Default, at the minimum, at the maximum, and disabled. A disabled slider dims through the disabled opacity token and ignores input.',
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
  parameters: desc('A disabled slider keeps its value and cannot be moved by pointer or keyboard.'),
}

export const Stepped: Story = {
  args: { step: 10, defaultValue: 40 },
  parameters: desc('`step` snaps the thumb to multiples of ten: the arrow keys move ten units at a time.'),
}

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
  parameters: desc('The `before` and `after` slots place icons on both sides of the track in an inline row.'),
}

export const Controlled: Story = {
  render: function ControlledSlider() {
    const [value, setValue] = useState(40)
    return (
      <div className="flex max-w-sm flex-col gap-2">
        <Slider
          aria-label="Volume"
          value={value}
          onValueChange={(next) => setValue(next as number)}
          min={0}
          max={100}
        />
        <p className="m-0 text-muted-foreground">Value: {value}</p>
      </div>
    )
  },
  parameters: desc(
    'Controlled with `value` and `onValueChange`: the single mode reports a number and also forwards the native `onChange` event.',
  ),
}

export const RangeSlider: Story = {
  args: { 'aria-label': 'Price', name: 'price', defaultValue: [20, 80], min: 0, max: 100 },
  parameters: desc(
    'Range mode: a `[start, end]` pair renders two thumbs sharing `name` and the fill between them. The thumbs cannot cross; the pair reports through `onValueChange`.',
  ),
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
  parameters: desc('The range mode takes the same `before` and `after` slots around the track.'),
}

export const SteppedRangeSlider: Story = {
  args: { 'aria-label': 'Price', name: 'price', defaultValue: [20, 80], min: 0, max: 100, step: 10 },
  parameters: desc('`step` applies to both thumbs of the range.'),
}
