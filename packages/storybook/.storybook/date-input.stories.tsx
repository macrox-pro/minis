import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCalendarEvent } from '@tabler/icons-react'
import { useState } from 'react'

import { DateInput, type DateInputProps, Field, Stack, Text } from '@macrox-pro/minis'
import FormDateInput from '../src/forms/date-input'
import dateInputSource from '../src/forms/date-input.tsx?raw'
import { desc, sizeControl } from '../src/story'

const TODAY = new Date(2026, 11, 20)
const SELECTED = new Date(2026, 11, 20)

function formatSelected(date: Date | null, locale?: string) {
  return date == null ? 'No date selected' : new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)
}

function DateInputDemo(
  props: Pick<
    DateInputProps,
    | 'locale'
    | 'minDate'
    | 'maxDate'
    | 'isDateDisabled'
    | 'picker'
    | 'today'
    | 'pins'
    | 'pinTypes'
    | 'dayType'
    | 'dayTypes'
    | 'disabled'
    | 'size'
    | 'placeholder'
  >,
) {
  const [date, setDate] = useState<Date | null>(() => new Date(2026, 11, 20))
  return (
    <Stack gap="sm" className="max-w-sm">
      <DateInput aria-label="Start date" value={date} onValueChange={setDate} {...props} />
      <Text>{formatSelected(date, props.locale)}</Text>
    </Stack>
  )
}

const meta: Meta<typeof DateInput> = {
  parameters: {
    docs: {
      description: {
        component:
          'DateInput is the masked date field of the Forms group. Digits are woven into the locale pattern derived from `Intl.DateTimeFormat.formatToParts` (segment order and separator), a complete entry validates strict calendar dates, century years, `minDate`/`maxDate` and `isDateDisabled` before committing a local-midnight `Date`, and partial text never commits. Empty text commits `null`; complete invalid text sets `data-invalid`/`aria-invalid` without committing and stays on blur for correction. The optional `picker` adds a trailing calendar button that opens the shared width-based overlay (`Popover` at or above 48rem, bottom `Sheet` below) over `Calendar`; choosing a day commits and closes, dismissal closes without committing and returns focus to the trigger. The native input owns `id`, `ref`, `name`, `aria-*`, `onBlur` and `onFocus` and submits the masked string.',
      },
    },
  },
  title: 'Forms/DateInput',
  component: DateInput,
  args: { 'aria-label': 'Start date', locale: 'en-US', placeholder: 'MM/DD/YYYY' },
  argTypes: { size: sizeControl, picker: { control: 'boolean' } },
}

export default meta

type Story = StoryObj<typeof DateInput>

export const Default: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field label="Start date" description="Type the date as MM/DD/YYYY, for example 12/20/2026.">
        <DateInput locale="en-US" name="startDate" />
      </Field>
    </div>
  ),
  parameters: desc(
    'The uncontrolled manual field shown empty with the locale-derived `MM/DD/YYYY` placeholder. Typing digits auto-inserts the separators, a complete valid date commits a local-midnight `Date`, partial text stays as a draft, and clearing the field commits `null`.',
  ),
}

export const Locale: Story = {
  render: () => (
    <Stack gap="md" className="max-w-sm">
      <Field label="US format (en-US)" description="Month first with a slash separator.">
        <DateInput locale="en-US" defaultValue={SELECTED} name="us-date" />
      </Field>
      <Field label="Russian format (ru-RU)" description="Day first with a dot separator.">
        <DateInput locale="ru-RU" defaultValue={SELECTED} name="ru-date" />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'The segment order, separator and placeholder come from `Intl.DateTimeFormat.formatToParts` for the locale: `en-US` prints `MM/DD/YYYY` and `ru-RU` prints `DD.MM.YYYY`. The mask follows the same order, and changing `locale` reformats a committed value in the new pattern.',
  ),
}

export const WithPicker: Story = {
  render: () => <DateInputDemo picker locale="en-US" today={TODAY} />,
  parameters: desc(
    'The field keeps manual typing and adds a trailing calendar button inside the input padding. Pressing it opens the same width-based overlay as DatePicker: below 48rem a bottom Sheet, at or above 48rem a Popover anchored to the field. Choosing a day commits it, fills the text in the locale pattern, closes the overlay and returns focus to the button; Escape, outside press, backdrop and host back close without committing.',
  ),
}

export const PickerPinsAndDayTypes: Story = {
  render: () => (
    <DateInputDemo
      picker
      locale="en-US"
      today={TODAY}
      pins={[new Date(2026, 11, 20), { date: new Date(2026, 11, 10), type: 'holiday' }]}
      pinTypes={{ holiday: { color: 'var(--minis-destructive)' } }}
      dayType={(date: Date) => (date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : undefined)}
      dayTypes={{ weekend: { color: 'var(--minis-destructive)', background: 'var(--minis-secondary-background)' } }}
    />
  ),
  parameters: desc(
    '`pins`, `pinTypes`, `dayType` and `dayTypes` forward into the picker calendar: December 20 keeps the selected primary fill with a contrast pin dot, the typed holiday pin uses its custom color, and weekend days tint the day number over the secondary background. Open the picker to inspect the decorated calendar.',
  ),
}

export const MinMax: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field label="Booking date" description="Only December 10-24, 2026 can be committed.">
        <DateInput
          locale="en-US"
          name="booking"
          minDate={new Date(2026, 11, 10)}
          maxDate={new Date(2026, 11, 24)}
          picker
          today={TODAY}
        />
      </Field>
    </div>
  ),
  parameters: desc(
    'Inclusive `minDate`/`maxDate` bounds apply before committing and disable the out-of-range days inside the picker. A complete date outside the bounds marks the field invalid without calling `onValueChange`.',
  ),
}

export const DisabledDates: Story = {
  render: () => (
    <DateInputDemo
      picker
      locale="en-US"
      today={TODAY}
      isDateDisabled={(date) => date.getDay() === 0 || date.getDay() === 6}
    />
  ),
  parameters: desc(
    '`isDateDisabled` blocks weekends before committing and inside the picker calendar, where disabled days stay focusable with `aria-disabled` but cannot be chosen.',
  ),
}

export const Invalid: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field
        label="Start date"
        description="Type a complete invalid date such as 02/31/2026 (or 31/02/2026 in a day-first locale): the field keeps the draft, sets data-invalid and aria-invalid, and does not commit until the date is fixed or cleared."
      >
        <DateInput locale="en-US" name="startDate" />
      </Field>
    </div>
  ),
  parameters: desc(
    'Invalid drafts are visible and correctable: have the canvas type `02/31/2026` to see the native input marked with `data-invalid="true"` and `aria-invalid="true"` while the invalid text stays on blur with no `onValueChange` call. Fix it to `02/28/2026` to clear the invalid state and commit.',
  ),
}

export const Form: Story = {
  render: () => <FormDateInput />,
  parameters: desc(
    'A React Hook Form `Controller` wiring for `Date | null`: `name`, `ref`, `value`, `onValueChange` and `onBlur` reach the control, `Field` places the label, and the picker stays inside the same form. The typed or picked date is shown below after each commit.',
    dateInputSource,
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field label="Start date">
        <DateInput locale="en-US" name="startDate" defaultValue={SELECTED} picker disabled />
      </Field>
    </div>
  ),
  parameters: desc(
    '`disabled` dims the field and the picker button with the disabled opacity token, blocks typing and prevents the overlay from opening.',
  ),
}

export const Dark: Story = {
  globals: { colorScheme: 'dark' },
  render: () => <DateInputDemo picker locale="en-US" today={TODAY} />,
  parameters: desc('The dark color scheme forced through story globals; the field and overlay follow semantic tokens.'),
}

export const Accent: Story = {
  globals: { accentPreset: 'violet' },
  render: () => <DateInputDemo picker locale="en-US" today={TODAY} />,
  parameters: desc('The accent preset changes the focus ring and the selected day fill in the picker calendar.'),
}

export const Narrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full max-w-80">
      <Field label="Start date" description="Open the calendar at the 320px phone viewport.">
        <DateInput locale="en-US" name="startDate" picker today={TODAY} defaultValue={SELECTED} />
      </Field>
    </div>
  ),
  parameters: desc(
    'At the 320px phone viewport the field fills the available width capped at 320px, the trailing picker button stays inside the padding, and the overlay opens as a bottom Sheet with safe-area padding.',
  ),
}

export const Wide: Story = {
  globals: { viewport: 'desktop' },
  render: () => (
    <div className="w-[64rem] max-w-sm">
      <Field label="Start date" description="Open the calendar at the 1024px desktop viewport.">
        <DateInput locale="en-US" name="startDate" picker today={TODAY} defaultValue={SELECTED} />
      </Field>
    </div>
  ),
  parameters: desc(
    'At the 1024px desktop viewport the overlay opens as a Popover anchored to the field with the shared calendar width, and the trailing picker button remains reachable by keyboard.',
  ),
}

export const Icons: Story = {
  render: () => (
    <Stack gap="sm" className="max-w-sm">
      <Text className="flex items-center gap-space-2">
        <IconCalendarEvent aria-hidden="true" />
        Calendar icon in surrounding copy
      </Text>
      <Field label="Start date" description="The field itself keeps its trailing picker button.">
        <DateInput locale="en-US" name="startDate" picker today={TODAY} />
      </Field>
    </Stack>
  ),
  parameters: desc(
    'Storybook examples may use `@tabler/icons-react` icons in surrounding copy; keep them decorative with `aria-hidden="true"`. The picker button uses the internal calendar icon sized through the Input adornment.',
  ),
}
