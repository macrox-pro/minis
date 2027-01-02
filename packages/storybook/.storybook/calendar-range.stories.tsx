import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconCalendarMonth } from '@tabler/icons-react'
import { useState } from 'react'

import { CalendarRange, type CalendarRangeProps, type CalendarRangeValue, Stack, Text } from '@macrox-pro/minis'
import { desc } from '../src/story'

function addDays(date: Date, amount: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

/** This week's Monday with `weekStartsOn: 1`; ranges around it always wrap a row. */
function thisMonday(): Date {
  const today = new Date()
  const monday = addDays(today, -((today.getDay() + 6) % 7))
  monday.setHours(0, 0, 0, 0)
  return monday
}

function formatRange(value: CalendarRangeValue | null, locale?: string) {
  if (value == null) return 'No range selected'
  const format = (date: Date) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
  return value.to == null ? `${format(value.from)} – …` : `${format(value.from)} – ${format(value.to)}`
}

function CalendarRangeDemo(
  props: Pick<
    CalendarRangeProps,
    | 'locale'
    | 'weekStartsOn'
    | 'minDate'
    | 'maxDate'
    | 'isDateDisabled'
    | 'pins'
    | 'pinTypes'
    | 'dayType'
    | 'dayTypes'
    | 'rangeColor'
    | 'rangeBackground'
    | 'rangeForeground'
    | 'previousMonthLabel'
    | 'nextMonthLabel'
  >,
) {
  const [range, setRange] = useState<CalendarRangeValue | null>(() => ({
    from: addDays(new Date(), -2),
    to: addDays(new Date(), 2),
  }))
  return (
    <Stack gap="sm">
      <Text className="flex items-center gap-space-2">
        <IconCalendarMonth aria-hidden="true" />
        Stay dates
      </Text>
      <CalendarRange value={range} onValueChange={setRange} {...props} />
      <Text>{formatRange(range, props.locale)}</Text>
    </Stack>
  )
}

const meta: Meta<typeof CalendarRangeDemo> = {
  parameters: {
    docs: {
      description: {
        component:
          'CalendarRange is the month-grid range selector: `value`/`defaultValue` is `{ from, to? }` (uncontrolled when `value` is omitted) and `onValueChange` emits the normalized local-midnight range with `from <= to`. The first press starts a pending `{ from }`, the second completes it (reversed presses swap, the same day gives equal endpoints), and the next press restarts. Disabled days cannot be endpoints but may sit inside a range. `locale`, `weekStartsOn`, bounds, the APG grid keyboard and Field wiring match Calendar; `previousMonthLabel` and `nextMonthLabel` override the month-navigation names. The `today` prop defaults to the live current local day and the stories use that real today; fixtures are placed relative to it so they stay visible.',
      },
    },
  },
  title: 'Date and Time/CalendarRange',
  component: CalendarRangeDemo,
}

export default meta

type Story = StoryObj<typeof CalendarRangeDemo>

export const Default: Story = {
  args: { locale: 'en-US', weekStartsOn: 1 },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'A completed five-day range across today: the band paints one continuous secondary strip across the cells with rounded caps, the endpoints keep circular primary indicators, and the today ring marks the live current day inside the range.',
  ),
}

export const PendingRange: Story = {
  render: () => (
    <Stack gap="sm">
      <CalendarRange defaultValue={{ from: new Date() }} locale="en-US" weekStartsOn={1} />
      <Text>The pending range shows the primary start indicator only, with no band yet.</Text>
    </Stack>
  ),
  parameters: desc(
    'A pending `{ from }` after the first press: today carries the circular primary indicator and no band. Press a second day to complete the range; the next press restarts.',
  ),
}

export const SingleDayRange: Story = {
  render: () => (
    <Stack gap="sm">
      <CalendarRange
        defaultValue={{ from: addDays(new Date(), 1), to: addDays(new Date(), 1) }}
        locale="en-US"
        weekStartsOn={1}
      />
      <Text>Equal endpoints collapse to one circular indicator with no band.</Text>
    </Stack>
  ),
  parameters: desc(
    'A single-day complete range (`from` equals `to`): one circular primary indicator on that day and no band, with both endpoint data marks on the day.',
  ),
}

export const WeekWrapRange: Story = {
  render: () => (
    <Stack gap="sm">
      <CalendarRange
        defaultValue={{ from: addDays(thisMonday(), -1), to: addDays(thisMonday(), 1) }}
        locale="en-US"
        weekStartsOn={1}
      />
      <Text>The band rounds its caps at the week row edges and continues seamlessly within a row.</Text>
    </Stack>
  ),
  parameters: desc(
    'A range from Sunday to Tuesday crossing the Sunday/Monday row boundary: the Sunday cell rounds its band cap on the right, the Monday cell rounds on the left, and bands of adjacent cells in one row touch edge-to-edge without gaps.',
  ),
}

export const SelectedRange: Story = {
  args: { locale: 'en-US', weekStartsOn: 1 },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'Press any enabled day to restart the range, then press a second day to complete it. The text below shows the pending `from – …` state and the normalized range; pressing a later day second swaps the endpoints so `from <= to`.',
  ),
}

export const NavigationLabels: Story = {
  render: () => <CalendarRangeDemo locale="en-US" previousMonthLabel="Earlier month" nextMonthLabel="Later month" />,
  parameters: desc('The month navigation names can be overridden per CalendarRange.'),
}

export const PinsRange: Story = {
  args: {
    locale: 'en-US',
    weekStartsOn: 1,
    pins: [
      addDays(new Date(), -2),
      { date: new Date(), type: 'event' },
      { date: addDays(new Date(), 4), type: 'holiday' },
    ],
    pinTypes: { holiday: { color: 'var(--minis-destructive)' } },
  },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'Pins on the range: the `from` endpoint turns its default dot contrast on the primary indicator, the middle day keeps the band with a typed `event` dot, and the typed `holiday` pin outside the range uses its `pinTypes` color. A custom color would stay on an endpoint too.',
  ),
}

export const DayTypesRange: Story = {
  args: {
    locale: 'en-US',
    weekStartsOn: 1,
    dayType: (date: Date) => {
      if (date.getDay() === new Date().getDay()) return 'holiday'
      return date.getDay() === 0 || date.getDay() === 6 ? 'weekend' : undefined
    },
    dayTypes: {
      weekend: { color: 'var(--minis-destructive)' },
      holiday: { color: 'var(--minis-primary)', background: 'var(--minis-secondary-background)' },
    },
  },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'Typed day coloring on the range: the primary endpoints ignore day types, the middle days keep the band and take only the holiday text color, weekend numbers outside the range tint `destructive` with their secondary background, and the today ring stays independent.',
  ),
}

export const CustomHighlight: Story = {
  args: {
    locale: 'en-US',
    weekStartsOn: 1,
    rangeColor: 'var(--minis-accent)',
    rangeBackground: 'color-mix(in oklch, var(--minis-accent) 75%, var(--minis-foreground))',
    rangeForeground: 'var(--minis-accent-foreground)',
    pins: [addDays(new Date(), -2), { date: addDays(new Date(), 2), type: 'arrival' }],
    pinTypes: { arrival: { color: 'var(--minis-destructive)' } },
  },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'Custom range highlight: `rangeColor` fills the endpoint, pending-start and single-day indicators, `rangeBackground` fills the whole continuous band (the middle cells and the half segments on the endpoint cells) in a mixed accent tone distinct from the default secondary band, and `rangeForeground` colors the selected-range day numbers. Pins show the dot behavior: the bare pin on the `from` endpoint takes `rangeForeground` as its default dot color on the filled indicator, while the typed `arrival` pin on the `to` endpoint keeps its custom `pinTypes` color. Inline styles apply only for provided props, so omitted props keep the primary, secondary-background and primary-foreground tokens. The caller picks a readable `rangeForeground` for custom fills — the kit does not compute contrast.',
  ),
}

export const MinMax: Story = {
  args: {
    locale: 'en-US',
    weekStartsOn: 1,
    minDate: addDays(new Date(), -7),
    maxDate: addDays(new Date(), 7),
  },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    'Inclusive bounds from the week before to the week after today dim the days outside them; the bounds themselves stay selectable and disabled days cannot become range endpoints.',
  ),
}

export const DisabledDates: Story = {
  args: {
    locale: 'en-US',
    weekStartsOn: 1,
    isDateDisabled: (date: Date) => date.getDay() === 0 || date.getDay() === 6,
  },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    '`isDateDisabled` blocks weekends. A range may still span a disabled Saturday or Sunday: the cell keeps its band and the day stays `aria-selected`, while the indicator dims and pressing a disabled endpoint does nothing.',
  ),
}

export const Locale: Story = {
  args: { locale: 'ru-RU', weekStartsOn: 1 },
  render: (args) => <CalendarRangeDemo {...args} />,
  parameters: desc(
    '`locale` drives the month title, weekday labels and accessible date names (Russian here), and `weekStartsOn={0}` starts the week on Sunday.',
  ),
}

export const Disabled: Story = {
  render: () => (
    <CalendarRange
      defaultValue={{ from: addDays(new Date(), -2), to: addDays(new Date(), 2) }}
      locale="en-US"
      weekStartsOn={1}
      disabled
    />
  ),
  parameters: desc(
    '`disabled` dims the grid, disables the month navigation buttons and stops every day from committing.',
  ),
}

export const Dark: Story = {
  globals: { colorScheme: 'dark' },
  render: () => <CalendarRangeDemo locale="en-US" weekStartsOn={1} />,
  parameters: desc(
    'The range calendar with the dark color scheme forced through story globals; endpoints and middle days follow the semantic tokens.',
  ),
}

export const Accent: Story = {
  globals: { accentPreset: 'violet' },
  render: () => <CalendarRangeDemo locale="en-US" weekStartsOn={1} />,
  parameters: desc('The range endpoints and today ring follow the accent through the semantic tokens.'),
}

export const Narrow: Story = {
  globals: { viewport: 'mobile2' },
  render: () => (
    <div className="w-full max-w-80">
      <CalendarRangeDemo locale="en-US" weekStartsOn={1} />
    </div>
  ),
  parameters: desc(
    'At the phone viewport the range calendar fills the available width capped at 320px: the seven fluid columns fit without page overflow, the band stays continuous across the narrower cells, and the endpoint indicators shrink while their rings stay contained.',
  ),
}

export const Wide: Story = {
  globals: { viewport: 'desktop' },
  render: () => (
    <div className="w-[24rem] max-w-full">
      <CalendarRangeDemo locale="en-US" weekStartsOn={1} />
    </div>
  ),
  parameters: desc(
    'At the desktop 1024px viewport the range calendar sits in a 384px column with the same range marks and pending text.',
  ),
}
