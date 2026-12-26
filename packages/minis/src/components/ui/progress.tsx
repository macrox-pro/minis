import type { ComponentProps, CSSProperties } from 'react'

import { defineVariants, tv } from '../../lib/cn'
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
  },
  defaultVariants: { variant: 'bar', complete: false, active: false },
})

const progressVariants = tv(progressRecipe)

/**
 * A determinate progress bar with optional step markers.
 */
type ProgressProps = Omit<ComponentProps<'div'>, 'children' | 'color'> &
  VariantProps<typeof progressVariants> & {
    value?: number
    max?: number
    color?: string
  }

function Progress({
  value = 0,
  max = 100,
  variant = 'bar',
  color,
  className,
  style,
  'aria-label': label,
  ...props
}: ProgressProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : variant === 'steps' ? 1 : 100
  const clamped = Number.isNaN(value) ? 0 : Math.min(safeMax, Math.max(0, value))
  const complete = clamped === safeMax
  const slots = progressVariants({ variant, complete })
  const completeStyle: CSSProperties | undefined =
    complete && color != null && color !== '' ? { backgroundColor: color } : undefined
  const percent = (clamped / safeMax) * 100
  // One marker per percentage point bounds DOM work for large ranges.
  const stepCount = Math.min(100, Math.max(1, Math.round(safeMax)))
  const completedSteps = Math.round((clamped / safeMax) * stepCount)
  const step = variant === 'steps' ? slots.step() : undefined
  const activeStep = variant === 'steps' && !complete ? progressVariants({ variant, active: true }).step() : step

  return (
    <div
      role="progressbar"
      aria-label={props['aria-labelledby'] == null ? (label ?? 'Progress') : undefined}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      data-slot="progress"
      data-variant={variant}
      className={slots.base({ className })}
      style={variant === 'steps' ? ({ '--step-gap-limit': `${50 / stepCount}%`, ...style } as CSSProperties) : style}
      {...props}
    >
      {variant === 'steps' ? (
        Array.from({ length: stepCount }, (_, index) => {
          return (
            <span
              key={index}
              data-slot="progress-step"
              className={index < completedSteps ? activeStep : step}
              style={completeStyle}
            />
          )
        })
      ) : (
        <div data-slot="progress-fill" className={slots.fill()} style={{ width: `${percent}%`, ...completeStyle }} />
      )}
    </div>
  )
}

export { Progress, progressVariants }
export type { ProgressProps }
