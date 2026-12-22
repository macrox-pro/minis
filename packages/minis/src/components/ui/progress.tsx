import type { ComponentProps, CSSProperties } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const progressRecipe = defineVariants({
  slots: {
    base: 'w-full',
    fill: 'minis-motion-progress h-full rounded-full bg-primary',
    step: 'h-1 min-w-1 flex-1 rounded-full bg-border',
  },
  variants: {
    variant: {
      bar: { base: 'relative h-1 overflow-hidden rounded-full bg-border' },
      steps: { base: 'flex items-center gap-(--minis-space-2)' },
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

function Progress({ value = 0, max = 100, variant = 'bar', color, className, style, ...props }: ProgressProps) {
  const safeMax = max > 0 ? max : variant === 'steps' ? 1 : 100
  const clamped = Math.min(safeMax, Math.max(0, value))
  const complete = clamped >= safeMax && safeMax > 0
  const slots = progressVariants({ variant, complete })
  const completeStyle: CSSProperties | undefined =
    complete && color != null && color !== '' ? { backgroundColor: color } : undefined
  const percent = (clamped / safeMax) * 100
  const stepCount = Math.max(0, Math.round(safeMax))
  const completedSteps = Math.min(stepCount, Math.max(0, Math.round(clamped)))

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={variant === 'steps' ? stepCount : safeMax}
      aria-valuenow={variant === 'steps' ? completedSteps : clamped}
      data-slot="progress"
      data-variant={variant}
      className={slots.base({ className })}
      style={style}
      {...props}
    >
      {variant === 'steps' ? (
        Array.from({ length: stepCount }, (_, index) => {
          return (
            <span
              key={index}
              data-slot="progress-step"
              className={progressVariants({
                variant,
                complete,
                active: !complete && index < completedSteps,
              }).step()}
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
