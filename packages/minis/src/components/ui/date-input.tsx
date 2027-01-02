import type { ComponentProps } from 'react'

import { useMaskedInput } from '../../hooks/use-masked-input'
import { useToday } from '../../hooks/use-today'
import { dayKey, startOfDay } from '../../lib/calendar-date'
import type { DayTypeStyle, Pin } from '../../lib/calendar-pins'
import type { VariantProps } from '../../lib/cn'
import { DEFAULT_LABELS } from '../../lib/labels'
import {
  formatDateForInput,
  isDateAllowed,
  isDateTextComplete,
  maskDateDigits,
  parseMaskedDate,
  resolveDateInputFormat,
} from '../../lib/date-input'
import { Calendar, calendarFocusSelector } from './calendar'
import { FieldPopupPicker } from './field-popup'
import { CalendarIcon } from './icons'
import { Input, inputVariants as dateInputVariants } from './input'

type DateInputProps = Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'type'> &
  VariantProps<typeof dateInputVariants> & {
    /** The committed local-midnight day, or `null` for an empty field. Omit to stay uncontrolled. */
    value?: Date | null
    /** Initial day when uncontrolled. */
    defaultValue?: Date | null
    /** Called with the committed local-midnight day, or `null` when the field becomes empty. */
    onValueChange?: (date: Date | null) => void
    /**
     * Explicit entry mask with the `DD`/`MM`/`YYYY` tokens exactly once each
     * in any order and punctuation/space literal separators with no ASCII
     * letters or digits (empty ones allowed, `DD.MM-YYYY`-style mixed ones
     * too). The placeholder is the mask itself and a mask change reformats
     * the committed value. Omitted keeps the locale-derived pattern; a
     * malformed mask falls back to it.
     */
    mask?: string
    /** BCP 47 locale deriving the segment order, separator and placeholder pattern. */
    locale?: string
    /** Accessible name of the trailing calendar trigger. Defaults to `"Open calendar"`. */
    openLabel?: string
    /** Visible title in the narrow Sheet and accessible name of the overlay dialog. */
    dialogTitle?: string
    /** Accessible name of the previous-month navigation button. */
    previousMonthLabel?: string
    /** Accessible name of the next-month navigation button. */
    nextMonthLabel?: string
    /** Inclusive lower bound applied before committing. */
    minDate?: Date
    /** Inclusive upper bound applied before committing. */
    maxDate?: Date
    /** Extra disabled days; bounds apply first. */
    isDateDisabled?: (date: Date) => boolean
    /** Shows the trailing calendar button and opens the date overlay. Defaults to `false`. */
    picker?: boolean
    /** Per-surface enter and exit durations in milliseconds. */
    motion?: { enter?: number; exit?: number }
    /** The day marked as today inside the picker calendar; defaults to the live current local day. */
    today?: Date
    /** One pin per local day, forwarded to the picker calendar. The last entry for a day wins. */
    pins?: Pin | readonly Pin[]
    /** Custom pin dot colors, forwarded to the picker calendar. */
    pinTypes?: Record<string, { color: string }>
    /** Day type lookup name, forwarded to the picker calendar. */
    dayType?: (date: Date) => string | undefined
    /** Per-type day coloring, forwarded to the picker calendar. */
    dayTypes?: Record<string, DayTypeStyle>
  }

type DateInputPickerProps = {
  disabled: boolean
  value: Date | null
  locale?: string
  today: Date | null
  minDate?: Date
  maxDate?: Date
  isDateDisabled?: (date: Date) => boolean
  pins?: Pin | readonly Pin[]
  pinTypes?: Record<string, { color: string }>
  dayType?: (date: Date) => string | undefined
  dayTypes?: Record<string, DayTypeStyle>
  openLabel: string
  dialogTitle: string
  motion?: { enter?: number; exit?: number }
  previousMonthLabel?: string
  nextMonthLabel?: string
  onSelect: (date: Date) => void
}

/**
 * The trailing picker button of `DateInput`: opens the shared width-based
 * overlay with a `Calendar` mirroring the field bounds, pins, day types and
 * locale. Pressing a day commits and closes; dismissal closes without
 * committing. Mounted only when `picker` is enabled, so plain fields add no
 * media query or overlay work.
 */
function DateInputPicker({
  disabled,
  value,
  locale,
  today,
  minDate,
  maxDate,
  isDateDisabled,
  pins,
  pinTypes,
  dayType,
  dayTypes,
  openLabel,
  dialogTitle,
  motion,
  previousMonthLabel,
  nextMonthLabel,
  onSelect,
}: DateInputPickerProps) {
  return (
    <FieldPopupPicker
      slot="date-input-picker"
      label={openLabel}
      dialogLabel={dialogTitle}
      disabled={disabled}
      focusSelector={calendarFocusSelector}
      icon={<CalendarIcon />}
      motion={motion}
    >
      {({ close }) => (
        <Calendar
          value={value}
          onValueChange={(day) => {
            onSelect(day)
            close()
          }}
          locale={locale}
          minDate={minDate}
          maxDate={maxDate}
          isDateDisabled={isDateDisabled}
          today={today ?? undefined}
          pins={pins}
          pinTypes={pinTypes}
          dayType={dayType}
          dayTypes={dayTypes}
          previousMonthLabel={previousMonthLabel}
          nextMonthLabel={nextMonthLabel}
        />
      )}
    </FieldPopupPicker>
  )
}

/**
 * The masked date field of the Forms group: digits are woven into the
 * locale-derived pattern (`Intl.DateTimeFormat.formatToParts` order and
 * separator) or the explicit `mask` token pattern, and a complete entry
 * validates strict calendar arithmetic and the optional bounds before
 * committing a local-midnight `Date`. Partial text never commits, empty text
 * commits `null`, and complete invalid text marks the native input invalid
 * while keeping the draft on blur for correction. The optional picker adds a
 * trailing calendar button that opens the shared `Popover`/`Sheet` overlay
 * over `Calendar`; choosing a day commits and closes, while dismissal closes
 * without committing and returns focus to the trigger. The native input owns
 * `id`, `ref`, `name`, `aria-*`, `onBlur`, `onFocus` and the submitted masked
 * string.
 */
function DateInput(controlProps: DateInputProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    mask,
    locale,
    openLabel = DEFAULT_LABELS.openCalendar,
    dialogTitle = DEFAULT_LABELS.chooseDate,
    previousMonthLabel,
    nextMonthLabel,
    minDate,
    maxDate,
    isDateDisabled,
    picker = false,
    motion,
    today,
    pins,
    pinTypes,
    dayType,
    dayTypes,
    size,
    disabled = false,
    className,
    placeholder,
    inputMode = 'numeric',
    'aria-invalid': ariaInvalid,
    ...props
  } = controlProps
  const todayDate = useToday(today)
  const format = resolveDateInputFormat(mask, locale)
  const normalizedValue = value === undefined ? undefined : value === null ? null : startOfDay(value)
  const normalizedDefault = defaultValue == null ? null : startOfDay(defaultValue)
  const {
    value: committed,
    text,
    invalid,
    handleChange,
    commit,
  } = useMaskedInput<Date>({
    value: normalizedValue,
    defaultValue: normalizedDefault,
    onValueChange,
    formatSignature: format.pattern,
    formatValue: (date) => formatDateForInput(date, format),
    maskDigits: (digits) => maskDateDigits(digits, format),
    isComplete: (masked) => isDateTextComplete(masked, format),
    parse: (masked) => parseMaskedDate(masked, format),
    isAllowed: (date) => isDateAllowed(date, { minDate, maxDate, isDateDisabled }),
    valueKey: dayKey,
  })
  const resolvedSize = size ?? 'md'
  const after = picker ? (
    <DateInputPicker
      disabled={disabled}
      value={committed}
      locale={locale}
      today={todayDate}
      minDate={minDate}
      maxDate={maxDate}
      isDateDisabled={isDateDisabled}
      pins={pins}
      pinTypes={pinTypes}
      dayType={dayType}
      dayTypes={dayTypes}
      openLabel={openLabel}
      dialogTitle={dialogTitle}
      motion={motion}
      previousMonthLabel={previousMonthLabel}
      nextMonthLabel={nextMonthLabel}
      onSelect={(date) => commit(date)}
    />
  ) : undefined

  return (
    <Input
      {...props}
      type="text"
      data-slot="date-input"
      data-invalid={invalid || undefined}
      size={resolvedSize}
      className={className}
      placeholder={placeholder ?? format.pattern}
      inputMode={inputMode}
      disabled={disabled}
      aria-invalid={invalid || ariaInvalid || undefined}
      after={after}
      value={text}
      onChange={handleChange}
    />
  )
}

export { DateInput, dateInputVariants }
export type { DateInputProps }
