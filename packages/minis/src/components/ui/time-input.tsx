import type { ComponentProps, KeyboardEvent } from 'react'
import { useMemo, useState } from 'react'

import { useMaskedInput } from '../../hooks/use-masked-input'
import { cn, defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import {
  formatTimeValue,
  isTimeTextComplete,
  maskTimeDigits,
  normalizeMinuteStep,
  parseMaskedTime,
  timePickerOptions,
} from '../../lib/time-input'
import { Caption } from './caption'
import { fieldBase, fieldSizes } from './control'
import { DateOverlayPicker } from './date-overlay'
import { ClockIcon } from './icons'
import { Input } from './input'

const timeInputVariants = tv({
  base: fieldBase,
  variants: {
    size: fieldSizes,
  },
  defaultVariants: { size: 'md' },
})

const timeInputPickerRecipe = defineVariants({
  slots: {
    panel: 'flex w-full min-w-0 flex-col gap-space-3',
    columns: 'grid min-h-0 min-w-0 grid-cols-2 gap-space-3',
    section: 'flex min-h-0 min-w-0 flex-col gap-space-1',
    label: 'text-center',
    column: 'flex max-h-60 min-h-0 min-w-0 flex-col gap-space-1 overflow-y-auto overscroll-contain rounded-control',
    option:
      'flex h-control-md min-w-0 shrink-0 items-center justify-center rounded-control text-size-body leading-text text-foreground hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring',
  },
  variants: {
    selected: {
      true: {
        option: 'bg-primary text-primary-foreground hover:bg-primary',
      },
      false: {},
    },
  },
  defaultVariants: { selected: false },
})

const timeInputPickerSlots = tv(timeInputPickerRecipe)

type TimeInputProps = Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'type'> &
  VariantProps<typeof timeInputVariants> & {
    /** Canonical 24-hour `'HH:mm'` value, or `null` for an empty field. Omit to stay uncontrolled. */
    value?: string | null
    /** Initial canonical time when uncontrolled. */
    defaultValue?: string | null
    /** Called with the committed canonical `'HH:mm'` value, or `null` when the field becomes empty. */
    onValueChange?: (value: string | null) => void
    /** Shows the trailing clock button and opens the time overlay. Defaults to `false`. */
    picker?: boolean
    /** Minute step for the picker column, an integer 1-60; defaults to `1`. */
    minuteStep?: number
  }

type TimePickerPanelProps = {
  value: string | null
  minuteStep: number
  onSelect: (value: string) => void
}

function handleColumnKeyDown(event: KeyboardEvent<HTMLDivElement>, values: readonly string[]) {
  const { key } = event
  if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') return
  if (event.defaultPrevented) return
  const origin = (event.target as HTMLElement).dataset.value
  if (origin == null) return
  const index = values.indexOf(origin)
  if (index < 0) return
  let nextIndex = index
  if (key === 'ArrowDown') nextIndex = Math.min(values.length - 1, index + 1)
  else if (key === 'ArrowUp') nextIndex = Math.max(0, index - 1)
  else if (key === 'Home') nextIndex = 0
  else nextIndex = values.length - 1
  const next = values[nextIndex]
  if (next == null || next === origin) return
  event.preventDefault()
  event.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${next}"]`)?.focus()
}

/**
 * The internal two-column hour/minute picker panel of `TimeInput`. Options are
 * computed only while the overlay is mounted: hours `00-23` and minutes by
 * `minuteStep` (an off-step current minute stays visible). Clicking an option
 * commits immediately while the overlay stays open for the other column; each
 * column keeps one roving tab stop and Arrow/Home/End move focus without
 * committing.
 */
function TimePickerPanel({ value, minuteStep, onSelect }: TimePickerPanelProps) {
  const { hours, minutes } = useMemo(() => timePickerOptions(minuteStep, value), [minuteStep, value])
  const selected = value ?? '00:00'
  const [selectedHour = '00', selectedMinute = '00'] = selected.split(':')
  const [hourFocus, setHourFocus] = useState<string | null>(null)
  const [minuteFocus, setMinuteFocus] = useState<string | null>(null)
  const activeHour = hourFocus != null && hours.includes(hourFocus) ? hourFocus : selectedHour
  const activeMinute = minuteFocus != null && minutes.includes(minuteFocus) ? minuteFocus : selectedMinute
  const slots = timeInputPickerSlots()

  return (
    <div data-slot="time-input-panel" className={slots.panel()}>
      <div data-slot="time-input-columns" className={slots.columns()}>
        <div data-slot="time-input-hour-section" className={slots.section()}>
          <Caption data-slot="time-input-hour-label" className={slots.label()}>
            Hour
          </Caption>
          <div
            data-slot="time-input-hours"
            role="listbox"
            aria-label="Hour"
            className={slots.column()}
            onKeyDown={(event) => handleColumnKeyDown(event, hours)}
          >
            {hours.map((hour) => {
              const isSelected = hour === selectedHour
              return (
                <button
                  key={hour}
                  type="button"
                  role="option"
                  data-slot="time-input-option"
                  data-column="hour"
                  data-value={hour}
                  data-selected={isSelected || undefined}
                  aria-selected={isSelected}
                  tabIndex={hour === activeHour ? 0 : -1}
                  className={timeInputPickerSlots({ selected: isSelected }).option()}
                  onClick={() => onSelect(`${hour}:${selectedMinute}`)}
                  onFocus={() => setHourFocus(hour)}
                >
                  {hour}
                </button>
              )
            })}
          </div>
        </div>
        <div data-slot="time-input-minute-section" className={slots.section()}>
          <Caption data-slot="time-input-minute-label" className={slots.label()}>
            Minute
          </Caption>
          <div
            data-slot="time-input-minutes"
            role="listbox"
            aria-label="Minute"
            className={slots.column()}
            onKeyDown={(event) => handleColumnKeyDown(event, minutes)}
          >
            {minutes.map((minute) => {
              const isSelected = minute === selectedMinute
              return (
                <button
                  key={minute}
                  type="button"
                  role="option"
                  data-slot="time-input-option"
                  data-column="minute"
                  data-value={minute}
                  data-selected={isSelected || undefined}
                  aria-selected={isSelected}
                  tabIndex={minute === activeMinute ? 0 : -1}
                  className={timeInputPickerSlots({ selected: isSelected }).option()}
                  onClick={() => onSelect(`${selectedHour}:${minute}`)}
                  onFocus={() => setMinuteFocus(minute)}
                >
                  {minute}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

type TimeInputPickerProps = {
  disabled: boolean
  value: string | null
  minuteStep: number
  onSelect: (value: string) => void
}

/**
 * The trailing picker button of `TimeInput`: opens the shared width-based
 * overlay with the internal two-column hour/minute panel. Mounted only when
 * `picker` is enabled.
 */
function TimeInputPicker({ disabled, value, minuteStep, onSelect }: TimeInputPickerProps) {
  return (
    <DateOverlayPicker
      slot="time-input-picker"
      label="Open time picker"
      dialogLabel="Choose time"
      disabled={disabled}
      focusSelector='[data-slot="time-input-option"][data-column="hour"][tabindex="0"]'
      icon={<ClockIcon />}
    >
      {() => <TimePickerPanel value={value} minuteStep={minuteStep} onSelect={onSelect} />}
    </DateOverlayPicker>
  )
}

/**
 * The masked 24-hour time field of the Forms group: digits are woven into
 * `HH:mm`, complete values validate `00-23`/`00-59` and commit canonical
 * `'HH:mm'`, partial text never commits, empty text commits `null`, and
 * complete invalid text marks the native input invalid while keeping the draft
 * on blur for correction. The optional picker adds a trailing clock button
 * that opens the shared `Popover`/`Sheet` overlay with internal hour and
 * minute option columns; selecting commits immediately while the overlay
 * stays open and dismissal keeps committed values. There is no public
 * `TimePicker`. The native input owns `id`, `ref`, `name`, `aria-*`,
 * `onBlur`, `onFocus` and the submitted masked string.
 */
function TimeInput(controlProps: TimeInputProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    picker = false,
    minuteStep,
    size,
    disabled = false,
    className,
    placeholder,
    inputMode = 'numeric',
    'aria-invalid': ariaInvalid,
    ...props
  } = controlProps
  const normalizedValue = value === undefined ? undefined : value === null ? null : (formatTimeValue(value) ?? null)
  const normalizedDefault = defaultValue == null ? null : formatTimeValue(defaultValue)
  const step = normalizeMinuteStep(minuteStep)
  const {
    value: committed,
    text,
    invalid,
    handleChange,
    commit,
  } = useMaskedInput<string>({
    value: normalizedValue,
    defaultValue: normalizedDefault,
    onValueChange,
    formatSignature: 'HH:mm',
    formatValue: (time) => time,
    maskDigits: maskTimeDigits,
    isComplete: isTimeTextComplete,
    parse: parseMaskedTime,
    valueKey: (time) => time,
  })
  const resolvedSize = size ?? 'md'
  const after = picker ? (
    <TimeInputPicker disabled={disabled} value={committed} minuteStep={step} onSelect={(next) => commit(next)} />
  ) : undefined

  return (
    <Input
      {...props}
      type="text"
      data-slot="time-input"
      data-invalid={invalid || undefined}
      size={resolvedSize}
      className={cn(timeInputVariants({ size: resolvedSize }), className)}
      placeholder={placeholder ?? 'HH:mm'}
      inputMode={inputMode}
      disabled={disabled}
      aria-invalid={invalid || ariaInvalid || undefined}
      after={after}
      value={text}
      onChange={handleChange}
    />
  )
}

export { TimeInput, timeInputVariants }
export type { TimeInputProps }
