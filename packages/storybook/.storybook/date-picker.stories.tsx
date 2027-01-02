import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCalendar, IconChevronDown } from '@tabler/icons-react'
import { useState } from 'react'

import { DatePicker, type DatePickerProps, Field, Stack, Text } from '@macrox-pro/minis'
import { desc } from '../src/story'

function addDays(date: Date, amount: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

function formatSelected(date: Date | null, locale?: string) {
  return date == null ? 'No date selected' : new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)
}

function DatePickerDemo(
  props: Pick<
    DatePickerProps,
    | 'locale'
    | 'weekStartsOn'
    | 'minDate'
    | 'maxDate'
    | 'isDateDisabled'
    | 'placeholder'
    | 'dialogTitle'
    | 'previousMonthLabel'
    | 'nextMonthLabel'
    | 'size'
    | 'pins'
    | 'pinTypes'
    | 'dayType'
    | 'dayTypes'
  >,
) {
  const [date, setDate] = useState<Date | null>(() => new Date())
  return (
    <Stack gap="sm" className="max-w-sm">
      <DatePicker value={date} onValueChange={setDate} {...props} />
      <Text>{formatSelected(date, props.locale)}</Text>
    </Stack>
  )
}

function DatePickerForm() {
  const [date, setDate] = useState<Date | null>(() => new Date())
  return (
    <form
      className="flex max-w-sm flex-col gap-space-4"
      onSubmit={(event) => {
        event.preventDefault()
      }}
    >
      <Field label="Pickup date" description="Press the field to choose a day.">
        <DatePicker
          name="pickup"
          value={date}
          onValueChange={setDate}
          locale="en-US"
          weekStartsOn={1}
          before={<IconCalendar aria-hidden="true" />}
        />
      </Field>
      <Text>{formatSelected(date, 'en-US')}</Text>
    </form>
  )
}

const meta: Meta<typeof DatePicker> = {
  parameters: {
    docs: {
      description: {
        component:
          'DatePicker is a field-styled trigger button presenting the single-date month `Calendar` in an overlay: width is the only adaptive input, so below the `md` breakpoint (48rem) it opens a bottom `Sheet` and at or above it opens a `Popover`. `placeholder`, `dialogTitle`, `previousMonthLabel`, and `nextMonthLabel` can override their English defaults. Pressing a day commits the local-midnight date and closes; Escape, outside press, backdrop press and the optional host back button close without committing. `value`/`defaultValue` (`Date | null`), `onValueChange`, and `open`/`defaultOpen`/`onOpenChange` follow the Forms contract.',
      },
    },
  },
  title: 'Date and Time/DatePicker',
  component: DatePicker,
}

export default meta

type Story = StoryObj<typeof DatePicker>

export const Default: Story = {
  render: () => <DatePicker locale="en-US" weekStartsOn={1} />,
  parameters: desc(
    'The uncontrolled trigger shows the `Select date` placeholder. Press it to open the overlay: a bottom Sheet below the md width and an anchored Popover at or above it. Focus moves into the calendar; press Escape, an outside area, or the backdrop to close without selecting.',
  ),
}

export const WithValue: Story = {
  render: () => <DatePicker defaultValue={new Date()} locale="en-US" weekStartsOn={1} />,
  parameters: desc(
    '`defaultValue` seeds the uncontrolled selection; the trigger formats the day with `Intl.DateTimeFormat` (`dateStyle: medium`) for the locale. The overlay calendar marks the live current day with the today ring by default.',
  ),
}

export const Constraints: Story = {
  render: () => (
    <DatePickerDemo
      locale="en-US"
      weekStartsOn={1}
      minDate={addDays(new Date(), -7)}
      maxDate={addDays(new Date(), 7)}
      isDateDisabled={(date: Date) => date.getDay() === 0 || date.getDay() === 6}
    />
  ),
  parameters: desc(
    'Inclusive `minDate`/`maxDate` bounds around today plus `isDateDisabled` weekends: blocked days stay focusable with `aria-disabled` and cannot be committed. The controlled text below updates only when a day is pressed.',
  ),
}

export const Locale: Story = {
  render: () => (
    <DatePickerDemo
      locale="ru-RU"
      placeholder="Pick a day"
      dialogTitle="Choose a day"
      previousMonthLabel="Earlier month"
      nextMonthLabel="Later month"
    />
  ),
  parameters: desc(
    '`locale="ru-RU"` drives the formatted date text, month title, weekday labels, accessible date names and the derived first day of the week (Russian here). `placeholder`, `dialogTitle`, and the calendar navigation labels override English defaults here; localize them in a real app.',
  ),
}

export const PinsAndDayTypes: Story = {
  render: () => (
    <DatePickerDemo
      locale="en-US"
      weekStartsOn={1}
      pins={[new Date(), { date: addDays(new Date(), -10), type: 'holiday' }]}
      pinTypes={{ holiday: { color: 'var(--minis-destructive)' } }}
      dayType={(date: Date) => (date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : undefined)}
      dayTypes={{ weekend: { color: 'var(--minis-destructive)', background: 'var(--minis-secondary-background)' } }}
    />
  ),
  parameters: desc(
    '`pins` and `dayType`/`dayTypes` forward into the overlay calendar: the selected day keeps its primary fill with the contrast pin dot, the typed `holiday` pin uses its `pinTypes` color, and weekend numbers tint `destructive` over the secondary background. Open the overlay to see the decorated grid.',
  ),
}

export const Icons: Story = {
  render: () => (
    <Stack gap="sm" className="max-w-sm">
      <DatePicker
        defaultValue={new Date()}
        locale="en-US"
        weekStartsOn={1}
        before={<IconCalendar aria-hidden="true" />}
        after={<IconChevronDown aria-hidden="true" />}
      />
      <Text>The icons are decorative and sit inside the trigger padding on each side.</Text>
    </Stack>
  ),
  parameters: desc(
    'The `before` and `after` slots mirror the Input adornments: each renders a decorative icon inside the leading or trailing padding edge, and the trigger grows its padding on the adorned sides. Keep `aria-hidden="true"` on the icons and name the control through `aria-label` or a `Field` label. The wrapper stays mounted when the slots toggle, so the trigger keeps its focus and identity.',
  ),
}

export const Form: Story = {
  render: () => <DatePickerForm />,
  parameters: desc(
    'A Controller-style controlled DatePicker inside a `Field` with a native `name`: the label is associated with the trigger button, clicking the label opens the overlay, and description and error state merge into `aria-describedby`/`aria-invalid`.',
  ),
}

export const Disabled: Story = {
  render: () => <DatePicker defaultValue={new Date()} locale="en-US" disabled />,
  parameters: desc('`disabled` sets the native disabled attribute, dims the trigger and prevents opening the overlay.'),
}

export const Narrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full max-w-80">
      <DatePicker defaultValue={new Date()} locale="en-US" weekStartsOn={1} />
    </div>
  ),
  parameters: desc(
    'Below the md width (48rem), including a 320px phone viewport, the trigger fills the available width capped at 320px and the overlay is a bottom Sheet with safe-area bottom padding.',
  ),
}

export const Wide: Story = {
  globals: { viewport: 'desktop' },
  render: () => (
    <div className="w-[64rem] max-w-full">
      <DatePicker defaultValue={new Date()} locale="en-US" weekStartsOn={1} />
    </div>
  ),
  parameters: desc(
    'At or above the md width (48rem, desktop 1024px here) the overlay is a Popover anchored `bottom-start` to the trigger, with the calendar width capped to the viewport.',
  ),
}

export const Dark: Story = {
  globals: { colorScheme: 'dark' },
  render: () => <DatePickerDemo locale="en-US" weekStartsOn={1} />,
  parameters: desc(
    'The dark color scheme forced through story globals; the trigger, overlay and calendar follow the semantic tokens.',
  ),
}

export const Accent: Story = {
  globals: { accentPreset: 'violet' },
  render: () => <DatePickerDemo locale="en-US" weekStartsOn={1} />,
  parameters: desc('The selected day and today ring follow the accent through the semantic tokens.'),
}
