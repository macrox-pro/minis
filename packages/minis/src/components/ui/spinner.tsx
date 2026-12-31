import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const spinnerVariants = tv({
  base: 'relative inline-flex items-center justify-center',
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

const spinnerRingVariants = tv({
  base: 'animate-spin motion-reduce:animate-none',
  variants: {
    size: {
      sm: 'size-icon-sm',
      md: 'size-icon-lg',
      lg: 'size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

const spinnerCenteredRingVariants = tv({
  base: 'animate-spin motion-reduce:animate-none',
  variants: {
    size: {
      sm: 'size-control-sm',
      md: 'size-control-md',
      lg: 'size-control-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

/**
 * An indeterminate activity indicator sized to the control steps.
 */
type SpinnerProps = ComponentProps<'span'> &
  VariantProps<typeof spinnerVariants> & {
    /**
     * Decorative content centered over the default ring (for example an icon or
     * glyph). `children` replace the ring and take precedence when both are
     * supplied.
     */
    center?: ReactNode
  }

function Spinner({ size, color, className, children, center, ...props }: SpinnerProps) {
  const centered = center != null
  const ring = (
    <svg
      aria-hidden="true"
      data-slot="spinner-ring"
      className={centered ? spinnerCenteredRingVariants({ size }) : spinnerRingVariants({ size })}
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r={centered ? 10 : 9} fill="none" stroke="currentColor" strokeWidth="2" opacity="0.25" />
      <path
        d={centered ? 'M22 12a10 10 0 0 0-10-10' : 'M21 12a9 9 0 0 0-9-9'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )

  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={children == null ? 'Loading' : undefined}
      data-slot="spinner"
      className={spinnerVariants({ size, color, className })}
      {...props}
    >
      {children != null ? (
        children
      ) : (
        <>
          {ring}
          {centered ? (
            <span
              data-slot="spinner-center"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {center}
            </span>
          ) : null}
        </>
      )}
    </span>
  )
}

export { Spinner, spinnerVariants }
export type { SpinnerProps }
