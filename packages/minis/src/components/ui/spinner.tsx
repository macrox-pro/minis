import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { CheckIcon, CloseIcon } from './icons'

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

const spinnerStateIconVariants = tv({
  base: 'pointer-events-none inline-flex items-center justify-center',
  variants: {
    size: {
      sm: 'size-icon-sm',
      md: 'size-icon-lg',
      lg: 'size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

/**
 * A caller-controlled status indicator with loading, success, and error states.
 */
type SpinnerProps = ComponentProps<'span'> &
  VariantProps<typeof spinnerVariants> & {
    /** The caller-controlled presentation state. Defaults to `loading`. */
    state?: 'loading' | 'success' | 'error'
    /**
     * Decorative glyph for success or error, rendered in an `aria-hidden`
     * 16/24/24px wrapper. Size it with `size-full` and inherit `currentColor`;
     * it is ignored while loading.
     */
    stateIcon?: ReactNode
    /**
     * Decorative content centered over the default ring (for example an icon or
     * glyph). It is shown only while loading. `children` replace built-in
     * content and take precedence over the ring, center, or state icon.
     */
    center?: ReactNode
  }

function Spinner({ size, color, className, children, center, state = 'loading', stateIcon, ...props }: SpinnerProps) {
  const centered = center != null
  const resolvedColor = color ?? (state === 'success' ? 'success' : state === 'error' ? 'destructive' : 'accent')
  const statusLabel = state === 'success' ? 'Success' : state === 'error' ? 'Error' : 'Loading'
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
      aria-label={children == null ? statusLabel : undefined}
      data-slot="spinner"
      className={spinnerVariants({ size, color: resolvedColor, className })}
      {...props}
    >
      {children != null ? (
        children
      ) : state === 'loading' ? (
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
      ) : (
        <span data-slot="spinner-state-icon" aria-hidden="true" className={spinnerStateIconVariants({ size })}>
          {stateIcon ??
            (state === 'success' ? <CheckIcon className="size-full" /> : <CloseIcon className="size-full" />)}
        </span>
      )}
    </span>
  )
}

export { Spinner, spinnerVariants }
export type { SpinnerProps }
