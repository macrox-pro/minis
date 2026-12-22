import type { ChangeEventHandler, ComponentProps, FocusEvent, KeyboardEvent, ReactElement, ReactNode, Ref } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { Adorned } from './adornment'

const sliderVariants = tv({
  base: 'relative flex w-full items-center text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3)',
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
  base: 'absolute inset-0 m-0 w-full appearance-none bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled) [&::-moz-range-thumb]:size-icon-md [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:size-icon-md [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-primary',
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

function normalizeRange(value: SliderRangeValue, min: number, max: number): [number, number] {
  const start = clamp(value[0], min, max)
  const end = clamp(value[1], min, max)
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
  const max = toNumber(maxProp, 100)
  const midpoint = min + (max - min) / 2
  const [current, setCurrent] = useControllableState<number>({
    value: value !== undefined ? clamp(value, min, max) : undefined,
    defaultValue: clamp(toNumber(defaultValue, midpoint), min, max),
    onChange: onValueChange,
  })
  const endPercent = percentOf(current, min, max)

  return (
    <span data-slot="slider" className={sliderVariants({ size, className })}>
      <SliderChrome startPercent={0} endPercent={endPercent} />
      <input
        {...props}
        ref={ref}
        type="range"
        data-slot="slider-thumb"
        min={minProp}
        max={maxProp}
        value={current}
        className={sliderThumbVariants({ range: false })}
        onChange={(event) => {
          setCurrent(clamp(Number(event.target.value), min, max))
          onChange?.(event)
        }}
      />
    </span>
  )
}

/**
 * The range mode. Two native thumbs share `name` and receive `onBlur`,
 * `onFocus`, and `onKeyDown`; there is no single native value, so `onChange`,
 * `form`, and `required` are not forwarded — wire the pair through
 * `Controller` with `onValueChange`.
 */
function SliderRange({
  size,
  className,
  value,
  defaultValue,
  onValueChange,
  onBlur,
  onFocus,
  onKeyDown,
  min: minProp,
  max: maxProp,
  step,
  disabled,
  name,
  id,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
}: SliderRangeProps & { ref?: Ref<HTMLInputElement> }) {
  const min = toNumber(minProp, 0)
  const max = toNumber(maxProp, 100)
  const pairDefault = isSliderRangeValue(defaultValue) ? defaultValue : ([min, max] as const)
  const pairValue = isSliderRangeValue(value) ? normalizeRange(value, min, max) : undefined
  const [current, setCurrent] = useControllableState<[number, number]>({
    value: pairValue,
    defaultValue: normalizeRange(pairDefault, min, max),
    onChange: onValueChange,
  })
  const startPercent = percentOf(current[0], min, max)
  const endPercent = percentOf(current[1], min, max)
  const startOnTop = current[0] > min + (max - min) / 2

  function commit(index: 0 | 1, raw: number) {
    const next: [number, number] = [current[0], current[1]]
    next[index] = clamp(raw, min, max)
    if (next[0] > next[1]) {
      if (index === 0) next[0] = next[1]
      else next[1] = next[0]
    }
    setCurrent(next)
  }

  function forwardBlur(event: FocusEvent<HTMLInputElement>) {
    onBlur?.(event)
  }
  function forwardFocus(event: FocusEvent<HTMLInputElement>) {
    onFocus?.(event)
  }
  function forwardKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
  }

  return (
    <span
      data-slot="slider"
      data-range=""
      className={sliderVariants({ size, className })}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      <SliderChrome startPercent={startPercent} endPercent={endPercent} />
      <input
        ref={ref}
        id={id}
        type="range"
        data-slot="slider-thumb"
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        name={name}
        value={current[0]}
        aria-label={ariaLabel != null ? `${ariaLabel} minimum` : 'Minimum'}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        onBlur={forwardBlur}
        onFocus={forwardFocus}
        onKeyDown={forwardKeyDown}
        className={sliderThumbVariants({ range: true, startOnTop })}
        onChange={(event) => commit(0, Number(event.target.value))}
      />
      <input
        type="range"
        data-slot="slider-thumb"
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        name={name}
        value={current[1]}
        aria-label={ariaLabel != null ? `${ariaLabel} maximum` : 'Maximum'}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        onBlur={forwardBlur}
        onFocus={forwardFocus}
        onKeyDown={forwardKeyDown}
        className={sliderThumbVariants({ range: true, startOnTop: !startOnTop })}
        onChange={(event) => commit(1, Number(event.target.value))}
      />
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
  const { before, after, ...rest } = props
  const { value, defaultValue } = rest as {
    value?: number | SliderRangeValue
    defaultValue?: number | SliderRangeValue
  }
  const range = isSliderRangeValue(value) || isSliderRangeValue(defaultValue)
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
