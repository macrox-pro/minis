import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { normalizeProgress } from '../../lib/progress'
import type { VariantProps } from '../../lib/cn'

const circularProgressRecipe = defineVariants({
  slots: {
    root: 'relative inline-flex shrink-0 items-center justify-center text-primary',
    indicator: 'size-full',
    track: 'stroke-border',
    arc: 'stroke-current',
    content: 'absolute inset-0 flex items-center justify-center p-1 text-center text-size-caption-1 leading-caption-1',
  },
  variants: {
    size: {
      sm: {
        root: 'size-control-sm',
        content: 'text-size-caption-2 leading-caption-2',
      },
      md: { root: 'size-control-md' },
      lg: { root: 'size-control-lg' },
    },
  },
  defaultVariants: { size: 'md' },
})

const circularProgressVariants = tv(circularProgressRecipe)

/**
 * A determinate circular progress indicator with optional centered content.
 */
type CircularProgressProps = Omit<ComponentProps<'div'>, 'children'> &
  VariantProps<typeof circularProgressVariants> & {
    /** Current value, clamped to `0…max`. */
    value: number
    /** Upper bound of the value range; defaults to `100`. */
    max?: number
    /** Decorative content centered inside the ring (for example a value or icon). */
    children?: ReactNode
  }

function CircularProgress({
  value,
  max = 100,
  size = 'md',
  className,
  children,
  'aria-label': label,
  ...props
}: CircularProgressProps) {
  const { max: safeMax, value: clamped } = normalizeProgress(value, max)
  const percent = Math.round((clamped / safeMax) * 1000000) / 10000
  const slots = circularProgressVariants({ size })

  return (
    <div
      role="progressbar"
      aria-label={props['aria-labelledby'] == null ? (label ?? 'Progress') : undefined}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      data-slot="circular-progress"
      className={slots.root({ className })}
      {...props}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 36 36"
        data-slot="circular-progress-indicator"
        className={slots.indicator()}
      >
        <circle
          data-slot="circular-progress-track"
          cx="18"
          cy="18"
          r="16"
          fill="none"
          strokeWidth="3"
          pathLength={100}
          className={slots.track()}
        />
        <circle
          data-slot="circular-progress-arc"
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          pathLength={100}
          strokeDasharray={`${percent} 100`}
          transform="rotate(-90 18 18)"
          className={slots.arc()}
        />
      </svg>
      {children != null ? (
        <span data-slot="circular-progress-content" aria-hidden="true" className={slots.content()}>
          {children}
        </span>
      ) : null}
    </div>
  )
}

export { CircularProgress, circularProgressVariants }
export type { CircularProgressProps }
