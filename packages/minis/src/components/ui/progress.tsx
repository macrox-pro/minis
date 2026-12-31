import type { ComponentProps, CSSProperties } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { normalizeProgress, normalizeProgressStops, resolveProgressColor } from '../../lib/progress'
import type { VariantProps } from '../../lib/cn'

const progressRecipe = defineVariants({
  slots: {
    base: 'w-full',
    fill: 'minis-motion-progress h-full rounded-full bg-primary',
    step: 'h-1 min-w-0 flex-1 rounded-full bg-border',
  },
  variants: {
    variant: {
      bar: { base: 'relative h-1 overflow-hidden rounded-full bg-border' },
      steps: { base: 'flex items-center gap-[min(var(--minis-space-2),var(--step-gap-limit))]' },
    },
    complete: {
      true: { fill: 'bg-success', step: 'bg-success' },
      false: {},
    },
    active: {
      true: { step: 'bg-primary' },
      false: {},
    },
    colorMode: {
      default: {},
      gradient: { fill: 'bg-primary' },
      valueColors: {
        fill: 'bg-[var(--minis-progress-value-fallback)] supports-[color:color-mix(in_oklab,red,red)]:bg-[var(--minis-progress-value-mix)]',
        step: 'bg-[var(--minis-progress-value-fallback)] supports-[color:color-mix(in_oklab,red,red)]:bg-[var(--minis-progress-value-mix)]',
      },
    },
  },
  defaultVariants: { variant: 'bar', complete: false, active: false, colorMode: 'default' },
})

const progressVariants = tv(progressRecipe)

/**
 * A determinate progress bar with optional step markers.
 */
type ProgressProps = Omit<ComponentProps<'div'>, 'children' | 'color'> &
  Omit<VariantProps<typeof progressVariants>, 'colorMode'> & {
    value?: number
    max?: number
    /** Legacy completion color applied when the bar reaches `max`. */
    color?: string
  } & (
    | {
        /**
         * CSS `linear-gradient(...)` painted across the bar fill (bar variant
         * only). Mutually exclusive with `valueColors`; a valid mode overrides
         * the legacy completion color.
         */
        gradient?: string
        valueColors?: never
      }
    | {
        /**
         * Value-unit color stops used for the bar or completed steps.
         * Interpolates with CSS `color-mix(in oklab)` between bracketing stops
         * and falls back to the lower stop color where `color-mix` is
         * unsupported. Mutually exclusive with `gradient`; a valid `valueColors`
         * takes precedence over `gradient` and overrides the legacy completion
         * color.
         */
        valueColors?: readonly { value: number; color: string }[]
        gradient?: never
      }
  )

function Progress({
  value = 0,
  max = 100,
  variant = 'bar',
  color,
  gradient,
  valueColors,
  className,
  style,
  'aria-label': label,
  ...props
}: ProgressProps) {
  const { max: safeMax, value: clamped } = normalizeProgress(value, max, variant === 'steps' ? 1 : 100)
  const complete = clamped === safeMax
  const percent = (clamped / safeMax) * 100
  // One marker per percentage point bounds DOM work for large ranges.
  const stepCount = Math.min(100, Math.max(1, Math.round(safeMax)))
  const completedSteps = Math.round((clamped / safeMax) * stepCount)
  const stops = valueColors == null ? [] : normalizeProgressStops(valueColors)
  const valueColor = stops.length > 0 ? resolveProgressColor(stops, clamped) : undefined
  const barGradient =
    valueColor == null && variant === 'bar' && typeof gradient === 'string' && gradient.trim() !== ''
      ? gradient.trim()
      : undefined
  const legacyCompleteStyle: CSSProperties | undefined =
    complete && valueColor == null && barGradient == null && color != null && color !== ''
      ? { backgroundColor: color }
      : undefined
  const baseSlots = progressVariants({ variant, complete })
  const fillSlots = progressVariants({
    variant,
    complete,
    colorMode: valueColor != null ? 'valueColors' : barGradient != null ? 'gradient' : 'default',
  })
  const completedStepSlots = progressVariants({
    variant,
    complete,
    active: variant === 'steps' && !complete,
    colorMode: valueColor != null ? 'valueColors' : 'default',
  })
  const stepClass = baseSlots.step()
  const completedStepClass = completedStepSlots.step()
  const rootStyle = {
    ...(variant === 'steps' ? { '--step-gap-limit': `${50 / stepCount}%` } : {}),
    ...(valueColor != null
      ? {
          '--minis-progress-value-fallback': valueColor.fallback,
          '--minis-progress-value-mix': valueColor.color,
        }
      : {}),
    ...style,
  } as CSSProperties

  return (
    <div
      role="progressbar"
      aria-label={props['aria-labelledby'] == null ? (label ?? 'Progress') : undefined}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      data-slot="progress"
      data-variant={variant}
      className={baseSlots.base({ className })}
      style={rootStyle}
      {...props}
    >
      {variant === 'steps' ? (
        Array.from({ length: stepCount }, (_, index) => {
          return (
            <span
              key={index}
              data-slot="progress-step"
              className={index < completedSteps ? completedStepClass : stepClass}
              style={legacyCompleteStyle}
            />
          )
        })
      ) : (
        <div
          data-slot="progress-fill"
          className={fillSlots.fill()}
          style={{
            width: `${percent}%`,
            ...legacyCompleteStyle,
            ...(barGradient != null ? { backgroundImage: barGradient } : undefined),
          }}
        />
      )}
    </div>
  )
}

export { Progress, progressVariants }
export type { ProgressProps }
