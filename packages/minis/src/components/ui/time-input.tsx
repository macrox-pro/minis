import type { ComponentProps } from 'react'

import { useMaskedInput } from '../../hooks/use-masked-input'
import type { VariantProps } from '../../lib/cn'
import {
  formatTimeForInput,
  formatTimeValue,
  isTimeTextComplete,
  maskTimeDigits,
  normalizeMinuteStep,
  parseMaskedTime,
  resolveTimeInputFormat,
} from '../../lib/time-input'
import { DateOverlayPicker } from './date-overlay'
import { ClockIcon } from './icons'
import { Input, inputVariants as timeInputVariants } from './input'
import { TimePicker } from './time-picker'

type TimeInputProps = Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'type'> &
  VariantProps<typeof timeInputVariants> & {
    /** Canonical 24-hour `'HH:mm'` value, or `null` for an empty field. Omit to stay uncontrolled. */
    value?: string | null
    /** Initial canonical time when uncontrolled. */
    defaultValue?: string | null
    /** Called with the committed canonical `'HH:mm'` value, or `null` when the field becomes empty. */
    onValueChange?: (value: string | null) => void
    /**
     * Explicit entry mask with the `HH`/`mm` tokens exactly once each in any
     * order and punctuation/space literal separators with no ASCII letters or
     * digits (empty ones allowed). The placeholder is the mask itself,
     * committed values stay canonical 24-hour `'HH:mm'`, and a mask change
     * reformats the committed value. Omitted keeps `HH:mm`; a malformed mask
     * falls back to it.
     */
    mask?: string
    /** Shows the trailing clock button and opens the time overlay. Defaults to `false`. */
    picker?: boolean
    /** Minute step for the picker column, an integer 1-60; defaults to `1`. */
    minuteStep?: number
  }

type TimeInputPickerProps = {
  disabled: boolean
  value: string | null
  minuteStep: number
  mask?: string
  onSelect: (value: string) => void
}

/**
 * The trailing picker button of `TimeInput`: opens the shared width-based
 * overlay (Popover at/above 48rem, bottom Sheet below) with the public wheel
 * `TimePicker`. Mounted only when `picker` is enabled.
 */
function TimeInputPicker({ disabled, value, minuteStep, mask, onSelect }: TimeInputPickerProps) {
  return (
    <DateOverlayPicker
      slot="time-input-picker"
      label="Open time picker"
      dialogLabel="Choose time"
      disabled={disabled}
      focusSelector='[data-slot="time-picker-option"][tabindex="0"]'
      icon={<ClockIcon />}
    >
      {() => (
        <TimePicker
          value={value}
          minuteStep={minuteStep}
          mask={mask}
          disabled={disabled}
          onValueChange={(next) => {
            if (next != null) onSelect(next)
          }}
        />
      )}
    </DateOverlayPicker>
  )
}

/**
 * The masked 24-hour time field of the Forms group: digits are woven into the
 * fixed `HH:mm` pattern or the explicit `mask` token pattern, complete values
 * validate `00-23`/`00-59` and commit canonical `'HH:mm'`, partial text never
 * commits, empty text commits `null`, and complete invalid text marks the
 * native input invalid while keeping the draft on blur for correction. The
 * optional picker adds a trailing clock button that opens the shared
 * `Popover`/`Sheet` overlay hosting the public wheel `TimePicker`; selecting
 * commits immediately while the overlay stays open for the other column, and
 * dismissal keeps committed values. The native input owns `id`, `ref`, `name`,
 * `aria-*`, `onBlur`, `onFocus` and the submitted masked string.
 */
function TimeInput(controlProps: TimeInputProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    mask,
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
  const format = resolveTimeInputFormat(mask)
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
    formatSignature: format.pattern,
    formatValue: (time) => formatTimeForInput(time, format),
    maskDigits: (digits) => maskTimeDigits(digits, format),
    isComplete: (masked) => isTimeTextComplete(masked, format),
    parse: (masked) => parseMaskedTime(masked, format),
    valueKey: (time) => time,
  })
  const resolvedSize = size ?? 'md'
  const after = picker ? (
    <TimeInputPicker
      disabled={disabled}
      value={committed}
      minuteStep={step}
      mask={mask}
      onSelect={(next) => commit(next)}
    />
  ) : undefined

  return (
    <Input
      {...props}
      type="text"
      data-slot="time-input"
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

export { TimeInput, timeInputVariants }
export type { TimeInputProps }
