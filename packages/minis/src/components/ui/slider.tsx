import type { ComponentProps, ReactNode, Ref } from 'react'
import { useState } from 'react'

import { cn, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { iconSize } from './adornment'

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
  },
  defaultVariants: { range: false },
})

type SliderRangeValue = readonly [number, number]

type SliderProps = Omit<ComponentProps<'input'>, 'size' | 'value' | 'defaultValue'> &
  VariantProps<typeof sliderVariants> & {
    value?: string | number | readonly string[] | SliderRangeValue
    defaultValue?: string | number | readonly string[] | SliderRangeValue
    onValueChange?: (value: [number, number]) => void
    before?: ReactNode
    after?: ReactNode
  }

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

function SliderSingle({
  size,
  className,
  value,
  defaultValue,
  min: minProp,
  max: maxProp,
  onChange,
  ref,
  ...props
}: SliderProps & { ref?: Ref<HTMLInputElement> }) {
  const min = toNumber(minProp, 0)
  const max = toNumber(maxProp, 100)
  const midpoint = min + (max - min) / 2
  const fallback = clamp(
    toNumber(isSliderRangeValue(defaultValue) ? undefined : (defaultValue as string | number | undefined), midpoint),
    min,
    max,
  )
  const controlled = value !== undefined && !isSliderRangeValue(value)
  const [uncontrolled, setUncontrolled] = useState(fallback)
  const current = controlled ? clamp(toNumber(value as string | number, fallback), min, max) : uncontrolled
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
        {...(controlled
          ? { value: value as string | number }
          : { defaultValue: defaultValue as string | number | undefined })}
        className={sliderThumbVariants({ range: false })}
        onChange={(event) => {
          if (!controlled) setUncontrolled(clamp(Number(event.target.value), min, max))
          onChange?.(event)
        }}
      />
    </span>
  )
}

function SliderRange({
  size,
  className,
  value,
  defaultValue,
  onValueChange,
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
}: SliderProps & { ref?: Ref<HTMLInputElement> }) {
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
        className={cn(sliderThumbVariants({ range: true }), startOnTop ? 'z-20' : 'z-10')}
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
        className={cn(sliderThumbVariants({ range: true }), startOnTop ? 'z-10' : 'z-20')}
        onChange={(event) => commit(1, Number(event.target.value))}
      />
    </span>
  )
}

function Slider({
  size,
  className,
  before,
  after,
  value,
  defaultValue,
  onValueChange,
  ref,
  ...props
}: SliderProps & { ref?: Ref<HTMLInputElement> }) {
  const range = isSliderRangeValue(value) || isSliderRangeValue(defaultValue)
  const field = range ? (
    <SliderRange
      size={size}
      className={className}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      ref={ref}
      {...props}
    />
  ) : (
    <SliderSingle size={size} className={className} value={value} defaultValue={defaultValue} ref={ref} {...props} />
  )

  if (before == null && after == null) return field

  const step = size ?? 'md'

  return (
    <span data-slot="slider-field" className="flex w-full items-center gap-(--minis-gap-control-md)">
      {before != null ? (
        <span data-slot="slider-before" className={`shrink-0 text-muted-foreground ${iconSize[step]}`}>
          {before}
        </span>
      ) : null}
      {field}
      {after != null ? (
        <span data-slot="slider-after" className={`shrink-0 text-muted-foreground ${iconSize[step]}`}>
          {after}
        </span>
      ) : null}
    </span>
  )
}

export { Slider, sliderVariants }
export type { SliderProps, SliderRangeValue }
