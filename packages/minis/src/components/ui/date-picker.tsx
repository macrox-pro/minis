import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, MouseEvent, ReactNode } from 'react'
import { useEffect, useId, useRef, useState } from 'react'

import { useHostBackButton } from '../../hooks/use-host-back-button'
import { formatDateMedium, startOfDay } from '../../lib/calendar-date'
import { useControllableState } from '../../lib/controllable-state'
import { cn, tv } from '../../lib/cn'
import { useMediaQuery } from '../../lib/use-media-query'
import { Adorned, adornedPad } from './adornment'
import { Calendar } from './calendar'
import { fieldBase, fieldSizes } from './control'
import { useFieldControl } from './field-context'
import { Popover } from './popover'
import { Sheet } from './sheet'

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
  /** The day that renders the today marker; defaults to the current date. */
  today?: Date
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
  /** Accessible name of the overlay dialog. Defaults to `"Choose date"`. */
  dialogTitle?: string
}

function DatePicker(controlProps: DatePickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    locale,
    placeholder = 'Select date',
    before,
    after,
    weekStartsOn,
    minDate,
    maxDate,
    isDateDisabled,
    today,
    size = 'md',
    disabled = false,
    open,
    defaultOpen,
    onOpenChange,
    dialogTitle = 'Choose date',
    className,
    ref,
    onClick,
    ...props
  } = useFieldControl(controlProps)
  const overlayId = useId()
  const [fallbackToday] = useState(() => new Date())
  const todayDate = startOfDay(today ?? fallbackToday)
  const wide = useMediaQuery('(min-width: 48rem)', false)
  const [selected, setSelected] = useControllableState<Date | null>({
    value,
    defaultValue: defaultValue == null ? null : startOfDay(defaultValue),
    // The picker only commits concrete days; the caller clears through `value`.
    onChange: (date) => {
      if (date != null) onValueChange?.(date)
    },
  })
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const mergedTriggerRef = useMergeRefs([triggerRef, ref])

  const backButton = useHostBackButton(() => setIsOpen(false), isOpen)

  // Focus the calendar tab stop once the overlay portal is mounted. The floating
  // focus manager schedules its own initial focus on the next animation frame,
  // so the day focus waits two frames to land after it.
  useEffect(() => {
    if (!isOpen) return
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const overlay = overlayRef.current ?? document.getElementById(overlayId)
        overlay
          ?.querySelector<HTMLButtonElement>('[data-slot="calendar-day"][tabindex="0"]')
          ?.focus({ preventScroll: true })
      })
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [isOpen, overlayId])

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
      today={todayDate}
    />
  )

  if (wide) {
    return (
      <>
        <Adorned slot="date-picker" layout="inset" size={size} before={before} after={after}>
          <Popover
            open={isOpen}
            onOpenChange={setIsOpen}
            trigger={trigger}
            placement="bottom-start"
            id={overlayId}
            aria-label={dialogTitle}
            className="w-[min(20rem,calc(100vw-1rem))]"
            ref={overlayRef}
          >
            {calendar}
          </Popover>
        </Adorned>
        {backButton}
      </>
    )
  }

  return (
    <>
      <Adorned slot="date-picker" layout="inset" size={size} before={before} after={after}>
        {trigger}
      </Adorned>
      <Sheet ref={overlayRef} open={isOpen} onOpenChange={setIsOpen} title={dialogTitle} id={overlayId}>
        {calendar}
      </Sheet>
      {backButton}
    </>
  )
}

export { DatePicker, datePickerVariants }
export type { DatePickerProps }
