import type { ComponentProps } from 'react'
import { Fragment, useMemo } from 'react'

import { useWheelColumn } from '../../hooks/use-wheel-column'
import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS } from '../../lib/labels'
import { timePickerParts, timePickerValue } from '../../lib/time-picker'
import { formatTimeValue, normalizeMinuteStep, resolveTimeInputFormat, timePickerOptions } from '../../lib/time-input'
import { useFieldControl, useFieldGroup } from './field-context'

const timePickerRecipe = defineVariants({
  slots: {
    root: 'relative flex w-full min-w-0 items-center justify-center gap-space-2',
    band: 'pointer-events-none absolute inset-x-0 top-1/2 h-control-lg -translate-y-1/2 rounded-control bg-secondary/80',
    column: 'relative z-10 w-20 min-w-0 shrink-0',
    scroller:
      'flex h-[calc(var(--minis-size-control-lg)*3)] touch-pan-y snap-y snap-mandatory scrollbar-none flex-col overflow-y-auto overscroll-contain rounded-control select-none',
    spacer: 'h-control-lg w-full shrink-0',
    option:
      'flex h-control-lg w-full shrink-0 snap-center snap-always items-center justify-center rounded-control text-size-body leading-text text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset',
    separator: 'relative z-10 text-size-headline leading-headline font-weight-2 text-muted-foreground select-none',
  },
  variants: {
    selected: {
      // The stationary band sits behind the digits; the selected row uses the
      // foreground color and the shared ring stays visible above the tint.
      true: { option: 'text-foreground' },
      false: {},
    },
    disabled: {
      true: { root: 'opacity-disabled' },
      false: {},
    },
  },
  defaultVariants: { selected: false, disabled: false },
})

const timePickerVariants = tv(timePickerRecipe)

type TimePickerProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** Canonical 24-hour `'HH:mm'` value, or `null` for no selection. Omit to stay uncontrolled. */
  value?: string | null
  /** Initial canonical time when uncontrolled. */
  defaultValue?: string | null
  /** Called with the committed canonical `'HH:mm'` value on selection. */
  onValueChange?: (value: string | null) => void
  /** Minute column step, an integer 1-60; defaults to `1`. */
  minuteStep?: number
  /** Quiet fallback for hosts without native scrollend; zero commits immediately. */
  scrollEndDelay?: number
  /**
   * Explicit entry mask with the `HH`/`mm` tokens exactly once each in any
   * order and punctuation/space literal separators with no ASCII letters or
   * digits; it sets the column order (and shows the literal between the
   * columns). Omitted or malformed keeps `HH:mm` (hours first, `:`
   * separator).
   */
  mask?: string
  hoursLabel?: string
  minutesLabel?: string
  /** Disables both columns and blocks clicks, keyboard handling and commits (native scrolling still moves visually). */
  disabled?: boolean
}

type TimePickerColumnProps = {
  column: 'hours' | 'minutes'
  label: string
  options: readonly string[]
  /** Selected option value, or `null` for the empty placeholder state. */
  selectedValue: string | null
  disabled: boolean
  scrollEndDelay?: number
  onCommit: (index: number) => void
}

function TimePickerColumn({
  column,
  label,
  options,
  selectedValue,
  disabled,
  scrollEndDelay,
  onCommit,
}: TimePickerColumnProps) {
  const activeIndex = selectedValue == null ? 0 : Math.max(0, options.indexOf(selectedValue))
  const wheel = useWheelColumn({
    optionCount: options.length,
    activeIndex,
    disabled,
    scrollEndDelay,
    onCommitIndex: onCommit,
  })
  const slots = timePickerVariants({ disabled })

  return (
    <div data-slot="time-picker-column" data-column={column} className={slots.column()}>
      <div
        ref={wheel.scrollerRef}
        data-slot="time-picker-scroller"
        role="listbox"
        aria-label={label}
        aria-orientation="vertical"
        aria-disabled={disabled || undefined}
        className={slots.scroller()}
        onKeyDown={wheel.handleKeyDown}
        onScroll={wheel.handleScroll}
        onWheel={wheel.handleWheel}
        onTouchStart={wheel.handleTouchStart}
        onPointerDown={wheel.handlePointerDown}
        onPointerMove={wheel.handlePointerMove}
        onPointerUp={wheel.handlePointerUp}
        onPointerCancel={wheel.handlePointerUp}
      >
        <span data-slot="time-picker-spacer" aria-hidden="true" className={slots.spacer()} />
        {options.map((option, index) => {
          const isSelected = selectedValue != null && option === selectedValue
          const isPlaceholder = selectedValue == null && index === 0
          const optionSlots = timePickerVariants({ selected: isSelected, disabled })
          return (
            <button
              key={option}
              type="button"
              role="option"
              data-slot="time-picker-option"
              data-column={column}
              data-value={option}
              data-index={index}
              data-selected={isSelected ? 'true' : undefined}
              data-placeholder={isPlaceholder ? 'true' : undefined}
              aria-selected={isSelected}
              aria-disabled={disabled || undefined}
              disabled={disabled}
              tabIndex={index === wheel.focusedIndex ? 0 : -1}
              className={optionSlots.option()}
              onFocus={() => wheel.handleFocusIndex(index)}
              onClick={() => {
                if (disabled || wheel.consumeDragClick()) return
                onCommit(index)
              }}
            >
              {option}
            </button>
          )
        })}
        <span data-slot="time-picker-spacer" aria-hidden="true" className={slots.spacer()} />
      </div>
    </div>
  )
}

/**
 * The inline two-column time wheel of the Forms group: hours `00-23` and a
 * minute list sized by `minuteStep`, each a three-row scroll-snap listbox with
 * hidden scrollbars and one centered selection. A stationary translucent band
 * marks the centered `control-lg` row across both columns and the separator.
 * Tap/click, wheel/touch scroll and drag commit the centered option; native
 * `scrollend` settles scrolling once (with a quiet fallback only on hosts
 * without it), a plain press keeps its native click target (pointer capture
 * starts only after a 4px drag), and a drag suppresses its ending click and
 * settles once. The keyboard moves, centers and commits with
 * Arrow/Home/End/PageUp/PageDown, and Enter/Space commits the focused option.
 * With no value both columns center the muted `00` placeholder rows without
 * `aria-selected`; the first interaction commits `HH:mm` (`00:00` for `00`).
 * `mask` orders the columns and shows its literal separator between them while
 * values stay canonical `'HH:mm'`. Selected digits use the foreground color and
 * the contained inset ring stays visible above the band.
 */
function TimePicker(controlProps: TimePickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    minuteStep,
    scrollEndDelay,
    mask,
    hoursLabel,
    minutesLabel,
    disabled = false,
    className,
    ref,
    ...props
  } = useFieldControl(controlProps)
  const labelledBy = useFieldGroup(props)
  const normalizedValue = value === undefined ? undefined : value === null ? null : (formatTimeValue(value) ?? null)
  const normalizedDefault = defaultValue == null ? null : (formatTimeValue(defaultValue) ?? null)
  const step = normalizeMinuteStep(minuteStep)
  const format = useMemo(() => resolveTimeInputFormat(mask), [mask])
  const [current, setCurrent] = useControllableState<string | null>({
    value: normalizedValue,
    defaultValue: normalizedDefault,
    onChange: onValueChange,
  })
  const { hours, minutes } = useMemo(() => timePickerOptions(step, current), [step, current])
  const parts = timePickerParts(current)

  function commitHour(index: number) {
    const hour = hours[index]
    if (hour == null) return
    setCurrent(timePickerValue(hour, parts.minutes))
  }

  function commitMinute(index: number) {
    const minute = minutes[index]
    if (minute == null) return
    setCurrent(timePickerValue(parts.hours, minute))
  }

  const slots = timePickerVariants({ disabled })
  const separator = format.literals[0] ?? ''
  const hourColumn = (
    <TimePickerColumn
      key="hours"
      column="hours"
      label={hoursLabel ?? DEFAULT_LABELS.hours}
      options={hours}
      selectedValue={current == null ? null : parts.hours}
      disabled={disabled}
      scrollEndDelay={scrollEndDelay}
      onCommit={commitHour}
    />
  )
  const minuteColumn = (
    <TimePickerColumn
      key="minutes"
      column="minutes"
      label={minutesLabel ?? DEFAULT_LABELS.minutes}
      options={minutes}
      selectedValue={current == null ? null : parts.minutes}
      disabled={disabled}
      scrollEndDelay={scrollEndDelay}
      onCommit={commitMinute}
    />
  )

  return (
    <div
      ref={ref}
      {...props}
      data-slot="time-picker"
      data-disabled={disabled || undefined}
      role={props.role ?? (labelledBy || props['aria-label'] ? 'group' : undefined)}
      aria-labelledby={labelledBy}
      className={slots.root({ className })}
    >
      <span data-slot="time-picker-band" aria-hidden="true" className={slots.band()} />
      {format.order.map((segment, index) => (
        <Fragment key={segment}>
          {index > 0 && separator !== '' ? (
            <span data-slot="time-picker-separator" aria-hidden="true" className={slots.separator()}>
              {separator}
            </span>
          ) : null}
          {segment === 'hours' ? hourColumn : minuteColumn}
        </Fragment>
      ))}
    </div>
  )
}

export { TimePicker, timePickerVariants }
export type { TimePickerProps }
