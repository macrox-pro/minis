import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconClock } from '@tabler/icons-react'
import { useState } from 'react'

import { Field, Stack, Text, TimeInput, type TimeInputProps } from '@macrox-pro/minis'
import FormTimeInput from '../src/forms/time-input'
import timeInputSource from '../src/forms/time-input.tsx?raw'
import { desc, sizeControl } from '../src/story'

function TimeInputDemo(
  props: Pick<
    TimeInputProps,
    | 'picker'
    | 'minuteStep'
    | 'disabled'
    | 'size'
    | 'placeholder'
    | 'openLabel'
    | 'dialogTitle'
    | 'doneLabel'
    | 'hoursLabel'
    | 'minutesLabel'
  >,
) {
  const [time, setTime] = useState<string | null>(() => '09:30')
  return (
    <Stack gap="sm" className="max-w-sm">
      <TimeInput aria-label="Start time" value={time} onValueChange={setTime} {...props} />
      <Text>{time == null ? 'No time selected' : `Selected ${time}`}</Text>
    </Stack>
  )
}

const meta: Meta<typeof TimeInput> = {
  parameters: {
    docs: {
      description: {
        component:
          'TimeInput is the masked 24-hour time field of the Forms group. Digits are woven into the explicit `mask` pattern (`HH`/`mm` tokens with separators with no ASCII letters or digits) or the default `HH:mm`; complete entries validate 00-23 and 00-59, partial text never commits, empty text commits `null`, complete invalid text marks the native input invalid without committing and stays on blur for correction, and a controlled `value` resynchronizes the text. `minuteStep` (integer 1-60, default 1) shapes only the picker minute column. The optional `picker` adds a trailing clock button that opens the shared width-based overlay (`Popover` at or above 48rem, bottom `Sheet` below) hosting the public wheel `TimePicker` with the field mask’s column order and separator: selecting commits immediately while the overlay stays open, `Done` closes without committing and returns focus, and dismissal keeps committed values. `openLabel`, `dialogTitle`, `doneLabel`, `hoursLabel`, and `minutesLabel` override the English strings. Manual typing and wheel selection stay in sync, including reordered masks such as `mm-HH`. The native input owns `id`, `ref`, `name`, `aria-*`, `onBlur` and `onFocus` and submits the masked string.',
      },
    },
  },
  title: 'Date and Time/TimeInput',
  component: TimeInput,
  args: { 'aria-label': 'Start time', placeholder: 'HH:mm' },
  argTypes: { size: sizeControl, picker: { control: 'boolean' }, minuteStep: { control: 'number' } },
}

export default meta

type Story = StoryObj<typeof TimeInput>

export const Default: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field label="Start time" description="Type a 24-hour time as HH:mm, for example 09:30.">
        <TimeInput name="startTime" />
      </Field>
    </div>
  ),
  parameters: desc(
    'The uncontrolled manual 24-hour field shown empty with the `HH:mm` placeholder. Digits auto-insert the colon, `00:00` through `23:59` commit canonical `HH:mm` values, partial text stays a draft, and clearing the field commits `null`.',
  ),
}

export const WithPicker: Story = {
  render: () => (
    <TimeInputDemo
      picker
      minuteStep={15}
      openLabel="Open clock"
      dialogTitle="Set a time"
      doneLabel="Finish time"
      hoursLabel="Hour"
      minutesLabel="Minute"
    />
  ),
  parameters: desc(
    'The field keeps manual typing and adds a trailing clock button inside the padding. This example overrides the picker, dialog, wheel and Done labels. Pressing the button opens the shared width-based overlay: a bottom Sheet below 48rem, a Popover at or above it, hosting the public wheel TimePicker. The wheel shows hours `00-23` and minutes by `minuteStep` in three-row scroll-snap columns; tapping, scrolling or using the keyboard commits immediately while the overlay stays open so the other column can be set next. `Finish time` closes without an extra value commit and returns focus to the trigger.',
  ),
}

export const MinuteStep: Story = {
  render: () => (
    <Stack gap="md" className="max-w-sm">
      <Field label="Every 15 minutes" description="minuteStep={15}">
        <TimeInput name="quarter" defaultValue="09:30" picker minuteStep={15} />
      </Field>
      <Field label="Every 5 minutes" description="minuteStep={5}">
        <TimeInput name="five" defaultValue="09:30" picker minuteStep={5} />
      </Field>
      <Field label="Every 30 minutes" description="minuteStep={30}">
        <TimeInput name="half" defaultValue="09:30" picker minuteStep={30} />
      </Field>
    </Stack>
  ),
  parameters: desc(
    '`minuteStep` changes the picker minute column only. Manual typing still accepts any valid minute, an off-step current minute stays visible and selected in sorted position, and out-of-range or fractional steps normalize (values below 1 or non-finite become 1, values above 60 become 60, fractions truncate).',
  ),
}

export const CustomMask: Story = {
  render: () => (
    <Stack gap="md" className="max-w-sm">
      <Field label="Dot separator" description="Type the time as HH.mm, for example 09.30.">
        <TimeInput name="dotTime" mask="HH.mm" />
      </Field>
      <Field label="Minutes first" description="Type the minutes, then the hours: mm-HH, for example 30-09 for 09:30.">
        <TimeInput name="minutesFirst" mask="mm-HH" />
      </Field>
    </Stack>
  ),
  parameters: desc(
    '`mask` reorders and re-separates the entry: `HH`/`mm` tokens each appear exactly once in any order with literal separators with no ASCII letters or digits (empty and varied separators allowed), the placeholder is the mask itself, and committed values stay canonical 24-hour `HH:mm`. A malformed mask (wrong case, missing or duplicate tokens, lettered or numeric separators) falls back to `HH:mm`, and changing `mask` reformats a committed value.',
  ),
}

export const PickerReorderedMask: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field
        label="Start time"
        description="Mask mm-HH: the minutes column comes first with a dash separator in both the text field and the wheel picker."
      >
        <TimeInput name="startTime" defaultValue="14:30" mask="mm-HH" picker minuteStep={5} />
      </Field>
    </div>
  ),
  parameters: desc(
    'The field mask drives the picker wheel too: `mm-HH` prints `30-14` and places the minutes column before the hours column with a dash separator. Typing a new time updates the wheel selection, and wheel selection rewrites the masked text while the canonical `HH:mm` value stays unchanged.',
  ),
}

export const Invalid: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field
        label="Start time"
        description="Type a complete invalid time such as 24:00 or 12:60: the field keeps the draft, sets data-invalid and aria-invalid, and does not commit until the time is fixed or cleared."
      >
        <TimeInput name="startTime" />
      </Field>
    </div>
  ),
  parameters: desc(
    'Invalid drafts are visible and correctable: have the canvas type `24:00` to see the native input marked with `data-invalid="true"` and `aria-invalid="true"` while the invalid text stays on blur with no `onValueChange` call. Fix it to `23:00` to clear the invalid state and commit.',
  ),
}

export const Form: Story = {
  render: () => <FormTimeInput />,
  parameters: desc(
    "A React Hook Form `Controller` wiring for `'HH:mm' | null`: `name`, `ref`, `value`, `onValueChange` and `onBlur` reach the control, `Field` places the label, and the picker stays inside the same form. The committed time is shown below after each selection.",
    timeInputSource,
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field label="Start time">
        <TimeInput name="startTime" defaultValue="09:30" picker disabled />
      </Field>
    </div>
  ),
  parameters: desc(
    '`disabled` dims the field and the picker button with the disabled opacity token, blocks typing and prevents the overlay from opening.',
  ),
}

export const Dark: Story = {
  globals: { colorScheme: 'dark' },
  render: () => <TimeInputDemo picker minuteStep={15} />,
  parameters: desc('The dark color scheme forced through story globals; the field and overlay follow semantic tokens.'),
}

export const Accent: Story = {
  globals: { accentPreset: 'violet' },
  render: () => <TimeInputDemo picker minuteStep={15} />,
  parameters: desc('The accent preset changes the focus ring and the selected hour/minute fill in the picker columns.'),
}

export const Narrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full max-w-80">
      <Field label="Start time" description="Open the time picker at the 320px phone viewport.">
        <TimeInput name="startTime" defaultValue="09:30" picker minuteStep={15} />
      </Field>
    </div>
  ),
  parameters: desc(
    'At the 320px phone viewport the field fills the available width capped at 320px, the trailing picker button stays inside the padding, and the overlay opens as a bottom Sheet; each option column scrolls locally without overflowing the sheet.',
  ),
}

export const Wide: Story = {
  globals: { viewport: 'desktop' },
  render: () => (
    <div className="w-[64rem] max-w-sm">
      <Field label="Start time" description="Open the time picker at the 1024px desktop viewport.">
        <TimeInput name="startTime" defaultValue="09:30" picker minuteStep={15} />
      </Field>
    </div>
  ),
  parameters: desc(
    'At the 1024px desktop viewport the overlay opens as a Popover anchored to the field with the shared overlay width, and the two option columns keep their local scroll and roving tab stops.',
  ),
}

export const Icons: Story = {
  render: () => (
    <Stack gap="sm" className="max-w-sm">
      <Text className="flex items-center gap-space-2">
        <IconClock aria-hidden="true" />
        Clock icon in surrounding copy
      </Text>
      <Field label="Start time" description="The field itself keeps its trailing picker button.">
        <TimeInput name="startTime" picker />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'Storybook examples may use `@tabler/icons-react` icons in surrounding copy; keep them decorative with `aria-hidden="true"`. The picker button uses the internal clock icon sized through the Input adornment.',
  ),
}
