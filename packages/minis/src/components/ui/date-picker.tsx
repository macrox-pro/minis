import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, MouseEvent, ReactNode } from 'react'
import { useRef } from 'react'

import { useFieldPopup } from '../../hooks/use-field-popup'
import { useToday } from '../../hooks/use-today'
import { formatDateMedium, startOfDay } from '../../lib/calendar-date'
import type { DayTypeStyle, Pin } from '../../lib/calendar-pins'
import { useControllableState } from '../../lib/controllable-state'
import { cn, tv } from '../../lib/cn'
import { DEFAULT_LABELS } from '../../lib/labels'
import { Adorned, adornedPad } from './adornment'
import { Calendar, calendarFocusSelector } from './calendar'
import { FieldPopup } from './field-popup'
import { fieldBase, fieldSizes } from './control'
import { useFieldControl } from './field-context'

const datePickerVariants = tv({
  base: cn(fieldBase, 'inline-flex items-center justify-between gap-space-2 text-start'),
  variants: {
    size: fieldSizes,
    empty: {
      true: 'text-muted-foreground',
      false: '',
    },
  },
  defaultVariants: { size: 'md', empty: false },
})

/**
 * The single-date field trigger of the Forms group: a field-styled button that
 * shows the formatted date or placeholder and presents `Calendar` in a
 * `Popover` at or above the `md` width (48rem) or a bottom `Sheet` below it.
 * Pressing a day commits and closes; Escape, outside press, backdrop and the
 * host back button close without committing. Optional `before`/`after` slots
 * mirror the Input adornments: the trigger stays the focusable root inside a
 * `date-picker-field` wrapper that stays mounted across decoration changes.
 */
type DatePickerProps = Omit<ComponentProps<'button'>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'children'> & {
  /** The selected local day, or `null` for no selection. */
  value?: Date | null
  /** Initial selection when uncontrolled. */
  defaultValue?: Date | null
  /** Called with the local-midnight day when a day is pressed. */
  onValueChange?: (date: Date) => void
  /** BCP 47 locale for the trigger text, calendar labels and derived week start. */
  locale?: string
  /** Accessible name of the previous-month navigation button. */
  previousMonthLabel?: string
  /** Accessible name of the next-month navigation button. */
  nextMonthLabel?: string
  /** Text shown while no date is selected. Defaults to `"Select date"`. */
  placeholder?: string
  /** Content rendered inside the leading padding edge. */
  before?: ReactNode
  /** Content rendered inside the trailing padding edge. */
  after?: ReactNode
  /** First day of the week; derived from the locale when omitted. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Inclusive lower bound. */
  minDate?: Date
  /** Inclusive upper bound. */
  maxDate?: Date
  /** Extra disabled days; bounds apply first. */
  isDateDisabled?: (date: Date) => boolean
  /** The day that renders the today marker; defaults to the live current local day. */
  today?: Date
  /** One pin per local day, drawn by the overlay calendar. The last entry for a day wins. */
  pins?: Pin | readonly Pin[]
  /** Custom overlay-calendar dot colors. Missing types fall back to default, then the kit color. */
  pinTypes?: Record<string, { color: string }>
  /** Overlay-calendar day type lookup name; forwarded to the inner `Calendar`. */
  dayType?: (date: Date) => string | undefined
  /** Overlay-calendar per-type day coloring, forwarded to the inner `Calendar`. */
  dayTypes?: Record<string, DayTypeStyle>
  /** Trigger size matching the shared field scale. Defaults to `md`. */
  size?: 'sm' | 'md' | 'lg'
  /** Disables the trigger. */
  disabled?: boolean
  /** Controlled overlay open state. */
  open?: boolean
  /** Initial overlay open state when uncontrolled. */
  defaultOpen?: boolean
  /** Called when the overlay requests opening or closing. */
  onOpenChange?: (open: boolean) => void
  /** Per-surface enter and exit durations in milliseconds. */
  motion?: { enter?: number; exit?: number }
  /** Visible title in the narrow Sheet and accessible name of the overlay dialog. Defaults to `"Choose date"`. */
  dialogTitle?: string
}

function DatePicker(controlProps: DatePickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    locale,
    placeholder = DEFAULT_LABELS.selectDate,
    before,
    after,
    weekStartsOn,
    minDate,
    maxDate,
    isDateDisabled,
    today,
    pins,
    pinTypes,
    dayType,
    dayTypes,
    size = 'md',
    disabled = false,
    open,
    defaultOpen,
    onOpenChange,
    motion,
    dialogTitle = DEFAULT_LABELS.chooseDate,
    previousMonthLabel,
    nextMonthLabel,
    className,
    ref,
    onClick,
    ...props
  } = useFieldControl(controlProps)
  const todayDate = useToday(today)
  const { overlayId, isOpen, setIsOpen, wide, overlayRef } = useFieldPopup({
    open,
    defaultOpen,
    onOpenChange,
    focusSelector: calendarFocusSelector,
  })
  const [selected, setSelected] = useControllableState<Date | null>({
    value,
    defaultValue: defaultValue == null ? null : startOfDay(defaultValue),
    // The picker only commits concrete days; the caller clears through `value`.
    onChange: (date) => {
      if (date != null) onValueChange?.(date)
    },
  })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const mergedTriggerRef = useMergeRefs([triggerRef, ref])

  function commit(day: Date) {
    setSelected(startOfDay(day))
    setIsOpen(false)
  }

  function handleTriggerClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event)
    if (event.defaultPrevented || disabled) return
    if (!isOpen) triggerRef.current?.focus({ preventScroll: true })
    // At/above md the Popover owns the click toggle; below md this toggles the Sheet.
    if (wide) return
    setIsOpen(!isOpen)
  }

  const adorned = before != null || after != null

  // The button stays the single field root in both overlay paths; the adornment
  // wrapper only adds the decoration spans around it, so toggling icons never
  // remounts the trigger or moves its focus.
  const trigger = (
    <button
      ref={mergedTriggerRef}
      type="button"
      data-slot="date-picker"
      data-placeholder={selected == null || undefined}
      disabled={disabled}
      className={datePickerVariants({
        size,
        empty: selected == null,
        className: cn(className, adorned ? adornedPad(size, before != null, after != null) : undefined),
      })}
      {...props}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={isOpen ? overlayId : undefined}
      onClick={handleTriggerClick}
    >
      {selected == null ? placeholder : formatDateMedium(selected, locale)}
    </button>
  )

  const calendar = (
    <Calendar
      value={selected}
      onValueChange={commit}
      locale={locale}
      weekStartsOn={weekStartsOn}
      minDate={minDate}
      maxDate={maxDate}
      isDateDisabled={isDateDisabled}
      today={todayDate ?? undefined}
      pins={pins}
      pinTypes={pinTypes}
      dayType={dayType}
      dayTypes={dayTypes}
      previousMonthLabel={previousMonthLabel}
      nextMonthLabel={nextMonthLabel}
    />
  )

  const overlay = (
    <FieldPopup
      wide={wide}
      open={isOpen}
      onOpenChange={setIsOpen}
      overlayId={overlayId}
      overlayRef={overlayRef}
      label={dialogTitle}
      trigger={trigger}
      motion={motion}
    >
      {calendar}
    </FieldPopup>
  )

  if (wide) {
    return (
      <Adorned slot="date-picker" layout="inset" size={size} before={before} after={after}>
        {overlay}
      </Adorned>
    )
  }

  return (
    <>
      <Adorned slot="date-picker" layout="inset" size={size} before={before} after={after}>
        {trigger}
      </Adorned>
      {overlay}
    </>
  )
}

export { DatePicker, datePickerVariants }
export type { DatePickerProps }
