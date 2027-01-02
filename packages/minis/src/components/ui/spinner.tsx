import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const spinnerVariants = tv({
  base: 'relative inline-flex shrink-0 items-center justify-center',
  variants: {
    size: {
      sm: 'size-control-sm',
      md: 'size-control-md',
      lg: 'size-control-lg',
    },
    color: {
      accent: 'text-accent',
      primary: 'text-primary',
      muted: 'text-muted-foreground',
      destructive: 'text-destructive',
      success: 'text-success',
    },
  },
  defaultVariants: { size: 'md', color: 'accent' },
})

/**
 * A caller-controlled status indicator with loading, success, and error states.
 */
type SpinnerProps = ComponentProps<'span'> &
  VariantProps<typeof spinnerVariants> & {
    /** The caller-controlled presentation state. Defaults to `loading`. */
    state?: 'loading' | 'success' | 'error'
    /** Decorative content centered above the ring in every state. */
    children?: ReactNode
  }

function Spinner(input: SpinnerProps) {
  const {
    size,
    color,
    className,
    children,
    state = 'loading',
    role,
    'aria-live': ariaLive,
    'aria-atomic': ariaAtomic,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...props
  } = input
  const resolvedColor = state === 'success' ? 'success' : state === 'error' ? 'destructive' : (color ?? 'accent')
  const statusLabel = state === 'success' ? 'Success' : state === 'error' ? 'Error' : 'Loading'
  const resolvedLabel = ariaLabelledBy != null ? ariaLabel : (ariaLabel ?? statusLabel)

  return (
    <span
      {...props}
      role={role ?? 'status'}
      aria-live={ariaLive ?? 'polite'}
      aria-atomic={ariaAtomic ?? true}
      aria-labelledby={ariaLabelledBy}
      aria-label={resolvedLabel}
      data-slot="spinner"
      data-state={state}
      className={spinnerVariants({ size, color: resolvedColor, className })}
    >
      <svg
        key={state}
        aria-hidden="true"
        data-slot="spinner-ring"
        data-state={state}
        className="minis-motion-spinner-ring size-full"
        viewBox="0 0 24 24"
      >
        {state === 'loading' ? (
          <>
            <circle
              data-slot="spinner-track"
              cx="12"
              cy="12"
              r="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.25"
            />
            <g data-slot="spinner-loading-arc" className="minis-motion-spinner-loading-arc">
              <path d="M22 12a10 10 0 0 0-10-10" fill="none" stroke="currentColor" strokeWidth="2" />
            </g>
          </>
        ) : (
          <circle
            data-slot="spinner-terminal-ring"
            cx="12"
            cy="12"
            r="10"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="0"
            className="minis-motion-spinner-terminal-ring"
          />
        )}
      </svg>
      {children != null ? (
        <span
          data-slot="spinner-content"
          aria-hidden="true"
          className="pointer-events-none absolute inset-[20%] flex items-center justify-center overflow-hidden rounded-full [&>*]:max-h-full [&>*]:max-w-full"
        >
          {children}
        </span>
      ) : null}
    </span>
  )
}

export { Spinner, spinnerVariants }
export type { SpinnerProps }
