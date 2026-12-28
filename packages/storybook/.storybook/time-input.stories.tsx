import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconClock } from '@tabler/icons-react'
import { useState } from 'react'

import { Field, Stack, Text, TimeInput, type TimeInputProps } from '@macrox-pro/minis'
import FormTimeInput from '../src/forms/time-input'
import timeInputSource from '../src/forms/time-input.tsx?raw'
import { desc, sizeControl } from '../src/story'

function TimeInputDemo(props: Pick<TimeInputProps, 'picker' | 'minuteStep' | 'disabled' | 'size' | 'placeholder'>) {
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
          'TimeInput is the masked 24-hour time field of the Forms group. Digits are woven into `HH:mm`; complete entries validate 00-23 and 00-59, partial text never commits, empty text commits `null`, complete invalid text marks the native input invalid without committing and stays on blur for correction, and a controlled `value` resynchronizes the text. `minuteStep` (integer 1-60, default 1) shapes only the picker minute column. The optional `picker` adds a trailing clock button that opens the shared width-based overlay (`Popover` at or above 48rem, bottom `Sheet` below) with internal hour and minute option columns: selecting commits immediately while the overlay stays open, dismissal keeps committed values, and focus returns to the trigger. There is no public `TimePicker` export. The native input owns `id`, `ref`, `name`, `aria-*`, `onBlur` and `onFocus` and submits the masked string.',
      },
    },
  },
  title: 'Forms/TimeInput',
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
  render: () => <TimeInputDemo picker minuteStep={15} />,
  parameters: desc(
    'The field keeps manual typing and adds a trailing clock button inside the padding. Pressing it opens the shared width-based overlay: a bottom Sheet below 48rem, a Popover at or above it. The overlay shows hour `00-23` and minute options by `minuteStep`; clicking an hour commits immediately while the overlay stays open so the minute column can be set next, and dismissing keeps the committed value.',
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
