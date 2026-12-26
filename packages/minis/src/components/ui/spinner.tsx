import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const spinnerVariants = tv({
  base: 'inline-flex items-center justify-center',
  variants: {
    size: {
      sm: 'size-control-sm [&_svg]:size-icon-sm',
      md: 'size-control-md [&_svg]:size-icon-lg',
      lg: 'size-control-lg [&_svg]:size-icon-lg',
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

const ring = (
  <svg aria-hidden="true" className="animate-spin motion-reduce:animate-none" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.25" />
    <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
)

/**
 * An indeterminate activity indicator sized to the control steps.
 */
type SpinnerProps = ComponentProps<'span'> & VariantProps<typeof spinnerVariants>

function Spinner({ size, color, className, children, ...props }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={children == null ? 'Loading' : undefined}
      data-slot="spinner"
      className={spinnerVariants({ size, color, className })}
      {...props}
    >
      {children ?? ring}
    </span>
  )
}

export { Spinner, spinnerVariants }
export type { SpinnerProps }
