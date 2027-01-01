import type { ChangeEventHandler, ComponentProps, ReactElement, ReactNode, Ref } from 'react'
import { useId } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { DEFAULT_LABELS } from '../../lib/labels'
import { useFieldControl, useFieldGroup } from './field-context'
import { useControllableState } from '../../lib/controllable-state'
import { Adorned } from './adornment'

const sliderVariants = tv({
  base: 'relative flex w-full items-center text-size-body leading-text font-weight-3',
  variants: {
    size: {
      sm: 'h-control-sm',
      md: 'h-control-md',
      lg: 'h-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

const sliderTrackVariants = tv({
  base: 'absolute inset-x-0 h-1 rounded-full bg-secondary',
})

const sliderFillVariants = tv({
  base: 'absolute h-1 rounded-full bg-primary',
})

const sliderThumbVariants = tv({
  base: 'absolute inset-0 m-0 w-full appearance-none bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-disabled [&::-moz-range-thumb]:size-icon-md [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:size-icon-md [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-primary',
  variants: {
    range: {
      true: 'pointer-events-none [&::-moz-range-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:pointer-events-auto',
      false: '',
    },
    startOnTop: {
      true: 'z-20',
      false: 'z-10',
    },
  },
  defaultVariants: { range: false },
})

/** The `[start, end]` pair that switches `Slider` into range mode. */
type SliderRangeValue = readonly [number, number]

/** Props shared by the single and range `Slider` modes. */
type SliderBaseProps = Omit<ComponentProps<'input'>, 'size' | 'value' | 'defaultValue' | 'onChange'> &
  VariantProps<typeof sliderVariants> & {
    /** Content rendered before the track, sized to the control step. */
    before?: ReactNode
    /** Content rendered after the track, sized to the control step. */
    after?: ReactNode
  }

/** Single-thumb `Slider` props: `value` and `defaultValue` are numbers, and `onValueChange` receives a number. */
type SliderSingleProps = SliderBaseProps & {
  value?: number
  defaultValue?: number
  /** Native change handler, forwarded from the range input. */
  onChange?: ChangeEventHandler<HTMLInputElement>
  /** Called with the clamped number on every value change. */
  onValueChange?: (value: number) => void
}

/** Range `Slider` props: `value` and `defaultValue` are `[start, end]` pairs, and `onValueChange` receives the pair. */
type SliderRangeProps = SliderBaseProps & {
  value?: SliderRangeValue
  defaultValue?: SliderRangeValue
  /** Called with the clamped `[start, end]` pair on every thumb change. */
  onValueChange?: (value: [number, number]) => void
  /** Returns a complete accessible name for the lower (`0`) or upper (`1`) thumb. */
  getAriaLabel?: (index: 0 | 1) => string
}

type SliderProps = SliderSingleProps | SliderRangeProps

function isSliderRangeValue(value: unknown): value is SliderRangeValue {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number' &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1])
  )
}

function toNumber(value: string | number | undefined, fallback: number) {
  if (value == null || value === '') return fallback
  const next = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(next) ? next : fallback
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function snap(value: number, min: number, max: number, step: SliderProps['step']) {
  const bounded = clamp(value, min, max)
  if (step === 'any' || min === max) return bounded
  const parsed = toNumber(step, 1)
  const interval = parsed > 0 ? parsed : 1
  const units = (bounded - min) / interval
  if (!Number.isFinite(units)) return bounded
  // Resolve midpoint ties upward and keep the final tick inside the native range.
  const ticks = Math.round(units + Number.EPSILON * Math.abs(units))
  const rounded = Number((min + ticks * interval).toPrecision(15))
  return rounded > max ? Math.max(min, Number((min + (ticks - 1) * interval).toPrecision(15))) : Math.max(min, rounded)
}

function normalizeRange(
  value: SliderRangeValue,
  min: number,
  max: number,
  step: SliderProps['step'],
): [number, number] {
  const start = snap(value[0], min, max, step)
  const end = snap(value[1], min, max, step)
  return start <= end ? [start, end] : [end, start]
}

function percentOf(value: number, min: number, max: number) {
  return max === min ? 0 : ((value - min) / (max - min)) * 100
}

function SliderChrome({ startPercent, endPercent }: { startPercent: number; endPercent: number }) {
  return (
    <>
      <span data-slot="slider-track" className={sliderTrackVariants()} />
      <span
        data-slot="slider-range"
        className={sliderFillVariants()}
        style={{ left: `${startPercent}%`, width: `${Math.max(0, endPercent - startPercent)}%` }}
      />
    </>
  )
}

/**
 * The single-thumb mode. The native input stays the form control: it keeps
 * `id`, `ref`, `name`, `disabled`, and the aria attributes, and forwards the
 * native `onChange` event while `onValueChange` receives the clamped number.
 */
function SliderSingle({
  size,
  className,
  value,
  defaultValue,
  min: minProp,
  max: maxProp,
  onChange,
  onValueChange,
  ref,
  ...props
}: SliderSingleProps & { ref?: Ref<HTMLInputElement> }) {
  const min = toNumber(minProp, 0)
  const max = Math.max(min, toNumber(maxProp, 100))
  const midpoint = min + (max - min) / 2
  const [stored, setCurrent] = useControllableState<number>({
    value: value !== undefined ? toNumber(value, midpoint) : undefined,
    defaultValue: toNumber(defaultValue, midpoint),
    onChange: onValueChange,
  })
  // The uncontrolled value is clamped to the current bounds on output, so a
  // later `min`/`max` change keeps the display and submission in range without
  // reporting a change.
  const current = snap(stored, min, max, props.step)
  const endPercent = percentOf(current, min, max)

  return (
    <span data-slot="slider" className={sliderVariants({ size, className })}>
      <SliderChrome startPercent={0} endPercent={endPercent} />
      <input
        {...props}
        ref={ref}
        type="range"
        data-slot="slider-thumb"
        min={min}
        max={max}
        value={current}
        className={sliderThumbVariants({ range: false })}
        onChange={(event) => {
          setCurrent(snap(Number(event.target.value), min, max, props.step))
          onChange?.(event)
        }}
      />
    </span>
  )
}

/**
 * Both native thumbs share name, form and keyboard and focus handlers.
 * Use Controller with onValueChange for the pair.
 */
function SliderRange({
  size,
  className,
  value,
  defaultValue,
  onValueChange,
  getAriaLabel,
  onBlur,
  onFocus,
  onKeyDown,
  min: minProp,
  max: maxProp,
  step,
  disabled,
  form,
  name,
  id,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
}: SliderRangeProps & { ref?: Ref<HTMLInputElement> }) {
  const min = toNumber(minProp, 0)
  const max = Math.max(min, toNumber(maxProp, 100))
  const labelledBy = useFieldGroup({ 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy })
  const labelId = useId()
  const pairDefault = isSliderRangeValue(defaultValue) ? defaultValue : ([min, max] as const)
  const [stored, setCurrent] = useControllableState<[number, number]>({
    value: isSliderRangeValue(value) ? [...value] : undefined,
    defaultValue: [...pairDefault],
    onChange: onValueChange,
  })
  // The uncontrolled pair is normalized to the current bounds on output, so a
  // later `min`/`max` change keeps the display and submission in range without
  // reporting a change.
  const current = normalizeRange(stored, min, max, step)
  const startPercent = percentOf(current[0], min, max)
  const endPercent = percentOf(current[1], min, max)
  const startOnTop = current[0] > min + (max - min) / 2
  const startSuffixId = `${labelId}-minimum`
  const endSuffixId = `${labelId}-maximum`
  const startAriaLabelledBy = getAriaLabel == null && labelledBy != null ? `${labelledBy} ${startSuffixId}` : undefined
  const endAriaLabelledBy = getAriaLabel == null && labelledBy != null ? `${labelledBy} ${endSuffixId}` : undefined
  const startAriaLabel =
    getAriaLabel?.(0) ??
    (labelledBy != null
      ? undefined
      : ariaLabel != null
        ? `${ariaLabel} ${DEFAULT_LABELS.minimum.toLowerCase()}`
        : DEFAULT_LABELS.minimum)
  const endAriaLabel =
    getAriaLabel?.(1) ??
    (labelledBy != null
      ? undefined
      : ariaLabel != null
        ? `${ariaLabel} ${DEFAULT_LABELS.maximum.toLowerCase()}`
        : DEFAULT_LABELS.maximum)

  const thumbProps = {
    type: 'range',
    'data-slot': 'slider-thumb',
    min,
    max,
    step,
    disabled,
    form,
    name,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    onBlur,
    onFocus,
    onKeyDown,
  }

  function commit(index: 0 | 1, raw: number) {
    const snapped = snap(raw, min, max, step)
    const next = index === 0 ? Math.min(snapped, current[1]) : Math.max(snapped, current[0])
    if (next === current[index]) return
    setCurrent(index === 0 ? [next, current[1]] : [current[0], next])
  }

  return (
    <span
      data-slot="slider"
      data-range=""
      className={sliderVariants({ size, className })}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
    >
      <SliderChrome startPercent={startPercent} endPercent={endPercent} />
      <input
        ref={ref}
        id={id}
        {...thumbProps}
        value={current[0]}
        aria-label={startAriaLabel}
        aria-labelledby={startAriaLabelledBy}
        className={sliderThumbVariants({ range: true, startOnTop })}
        onChange={(event) => commit(0, Number(event.target.value))}
      />
      <input
        {...thumbProps}
        value={current[1]}
        aria-label={endAriaLabel}
        aria-labelledby={endAriaLabelledBy}
        className={sliderThumbVariants({ range: true, startOnTop: !startOnTop })}
        onChange={(event) => commit(1, Number(event.target.value))}
      />
      {getAriaLabel == null && labelledBy != null ? (
        <>
          <span id={startSuffixId} className="sr-only">
            {DEFAULT_LABELS.minimum.toLowerCase()}
          </span>
          <span id={endSuffixId} className="sr-only">
            {DEFAULT_LABELS.maximum.toLowerCase()}
          </span>
        </>
      ) : null}
    </span>
  )
}

/**
 * A native range input wearing the kit track. A number (or scalar) value renders
 * one thumb and reports `onValueChange(value)` plus the native `onChange` event;
 * a `[start, end]` pair renders two thumbs that share `name` and reports the
 * pair through `onValueChange`. The focusable input owns `id` and `ref`.
 */
function Slider(props: SliderSingleProps & { ref?: Ref<HTMLInputElement> }): ReactElement
function Slider(props: SliderRangeProps & { ref?: Ref<HTMLInputElement> }): ReactElement
function Slider(props: SliderProps & { ref?: Ref<HTMLInputElement> }): ReactElement {
  const { before, after, ...rest } = useFieldControl(props)
  const range = isSliderRangeValue(rest.value) || isSliderRangeValue(rest.defaultValue)
  const field = range ? (
    <SliderRange {...(rest as SliderRangeProps & { ref?: Ref<HTMLInputElement> })} />
  ) : (
    <SliderSingle {...(rest as SliderSingleProps & { ref?: Ref<HTMLInputElement> })} />
  )

  return (
    <Adorned slot="slider" layout="inline" size={rest.size ?? null} before={before} after={after}>
      {field}
    </Adorned>
  )
}

export { Slider, sliderVariants }
export type { SliderProps, SliderRangeProps, SliderRangeValue, SliderSingleProps }
