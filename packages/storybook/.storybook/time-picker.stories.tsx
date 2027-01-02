import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Stack, Text, TimePicker, type TimePickerProps } from '@macrox-pro/minis'
import FormTimePicker from '../src/forms/time-picker'
import timePickerSource from '../src/forms/time-picker.tsx?raw'
import { desc } from '../src/story'

type TimePickerDemoProps = Pick<TimePickerProps, 'minuteStep' | 'mask' | 'disabled' | 'hoursLabel' | 'minutesLabel'> & {
  initial?: string | null
}

function TimePickerDemo({ initial = '09:30', ...props }: TimePickerDemoProps) {
  const [time, setTime] = useState<string | null>(() => initial)
  return (
    <Stack gap="sm" className="max-w-xs">
      <TimePicker aria-label="Start time" value={time} onValueChange={setTime} {...props} />
      <Text>{time == null ? 'No time selected' : `Selected ${time}`}</Text>
    </Stack>
  )
}

const meta: Meta<typeof TimePicker> = {
  parameters: {
    docs: {
      description: {
        component:
          'TimePicker is the inline two-column wheel picker of the Forms group. Each column is a three-row scroll-snap listbox with hidden scrollbars; a stationary translucent selection band marks the centered row across both columns and the separator. Tap or click an option to center and commit it (a plain press stays clickable; pointer capture starts only after a 4px mouse drag, whose ending click is suppressed), scroll with wheel or touch to commit the row when the native `scrollend` event fires (a quiet fallback runs only on hosts without it), drag with a mouse, or use the keyboard (ArrowUp/Down, Home/End, PageUp/PageDown move, center and commit immediately; Enter/Space commits the focused option). The value is canonical 24-hour `HH:mm` or `null`; with no value both columns center muted `00` placeholder rows and the first interaction commits. `hoursLabel` and `minutesLabel` override the column names. `minuteStep` (integer 1-60, default 1) sizes the minute list and keeps an off-step current minute visible; `mask` reorders the columns and shows its literal separator while values stay canonical; `disabled` dims the wheel and blocks selection, clicks, keyboard navigation and commit callbacks; native wheel scrolling can still move a column visually without committing.',
      },
    },
  },
  title: 'Date and Time/TimePicker',
  component: TimePicker,
  args: { 'aria-label': 'Start time' },
}

export default meta

type Story = StoryObj<typeof TimePicker>

export const Default: Story = {
  render: () => <TimePickerDemo />,
  parameters: desc(
    'A controlled wheel showing `09:30`: a stationary translucent band spans the centered row across both columns, the selected hour and minute digits use the foreground color, the current value is shown below, and keyboard focus draws a visible inset ring above the band. Click another hour or minute, scroll a column, or tab into a column and use the Arrow keys to move and commit.',
  ),
}

export const MinuteStep: Story = {
  render: () => <TimePickerDemo minuteStep={15} initial="09:30" />,
  parameters: desc(
    '`minuteStep={15}` narrows the minute column to `00`, `15`, `30`, `45`; a controlled off-step current minute would stay visible in sorted position. The hour column keeps all 24 options, so the DOM never exceeds 84 option rows.',
  ),
}

export const CustomColumnLabels: Story = {
  render: () => <TimePickerDemo hoursLabel="Hour" minutesLabel="Minute" />,
  parameters: desc('`hoursLabel` and `minutesLabel` override the accessible names of the two wheel columns.'),
}

export const CustomMask: Story = {
  render: () => (
    <Stack gap="md" className="max-w-xs">
      <div>
        <Text weight="2">HH.mm</Text>
        <TimePickerDemo mask="HH.mm" />
      </div>
      <div>
        <Text weight="2">mm-HH (minutes first)</Text>
        <TimePickerDemo mask="mm-HH" initial="14:30" />
      </div>
    </Stack>
  ),
  parameters: desc(
    '`mask` controls the column order and the visible literal separator between them: `HH.mm` keeps hours first with a dot, while `mm-HH` puts the minutes column first with a dash. Committed values stay canonical `HH:mm` (`14:30`). An empty separator (`HHmm`) shows no separator, and a malformed mask falls back to `HH:mm`.',
  ),
}

export const NullValue: Story = {
  render: () => <TimePickerDemo initial={null} />,
  parameters: desc(
    'With `value={null}` both columns center the muted `00` placeholder rows without `aria-selected="true"` or selected foreground styling; the stationary band still marks the center row. The first tap, key or scroll settle commits a real value: selecting `00` commits `00:00` rather than staying empty.',
  ),
}

export const Disabled: Story = {
  render: () => <TimePickerDemo initial="09:30" disabled />,
  parameters: desc(
    '`disabled` dims the wheel with the disabled opacity token, disables every option and blocks clicks, keyboard movement and commit callbacks; native wheel scrolling can still move a column visually but never commits.',
  ),
}

export const Form: Story = {
  render: () => <FormTimePicker />,
  parameters: desc(
    'A React Hook Form `Controller` wiring for the `HH:mm | null` value: `Field` names the wheel group, the controlled value follows the form state, and the picked time is shown below.',
    timePickerSource,
  ),
}

export const Dark: Story = {
  globals: { colorScheme: 'dark' },
  render: () => <TimePickerDemo minuteStep={15} />,
  parameters: desc('The dark color scheme forced through story globals; the wheel follows the semantic tokens.'),
}

export const Accent: Story = {
  globals: { accentPreset: 'violet' },
  render: () => <TimePickerDemo minuteStep={15} />,
  parameters: desc(
    'The accent preset changes the visible inset focus ring (`ring-ring`) drawn above the translucent selection band; selected digits follow the foreground token.',
  ),
}

export const Narrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full max-w-80">
      <TimePickerDemo minuteStep={15} />
    </div>
  ),
  parameters: desc(
    'A true 320px phone viewport: the two fixed-width wheel columns and the stationary selection band fit centered inside the narrow container without horizontal overflow or visible scrollbars.',
  ),
}

export const Wide: Story = {
  globals: { viewport: 'desktop' },
  render: () => (
    <div className="w-[64rem] max-w-full">
      <TimePickerDemo minuteStep={15} />
    </div>
  ),
  parameters: desc(
    'A 1024px desktop viewport: the inline wheel stays centered in the available width; inside a Popover it uses the shared 20rem surface and inside a mobile Sheet the bottom safe-area padding.',
  ),
}
