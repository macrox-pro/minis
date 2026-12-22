import type { ComponentProps, ReactNode } from 'react'
import { useEffect } from 'react'

import { tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { usePresence } from '../../lib/presence'
import { MinisPortal } from '../../primitives/portal'

const snackbarVariants = tv({
  base: 'minis-motion-snackbar fixed inset-x-4 bottom-4 z-50 mb-safe-bottom inline-flex min-h-control-md items-center gap-(--minis-gap-control-md) rounded-surface bg-foreground px-(--minis-padding-control-md) py-(--minis-padding-control-sm) text-background',
})

type SnackbarProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  duration?: number
  before?: ReactNode
  action?: ReactNode
}

function Snackbar({
  open,
  defaultOpen = false,
  onOpenChange,
  duration = 4000,
  before,
  action,
  className,
  children,
  ...props
}: SnackbarProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const { mounted, state } = usePresence(isOpen)

  useEffect(() => {
    if (!isOpen || duration <= 0) return
    const timer = window.setTimeout(() => setIsOpen(false), duration)
    return () => window.clearTimeout(timer)
  }, [duration, isOpen, setIsOpen])

  if (!mounted) return null

  return (
    <MinisPortal>
      <div role="status" data-slot="snackbar" data-state={state} className={snackbarVariants({ className })} {...props}>
        {before != null ? (
          <div data-slot="snackbar-before" className="shrink-0 [&_svg]:size-icon-md">
            {before}
          </div>
        ) : null}
        <div data-slot="snackbar-content" className="min-w-0 flex-1">
          {children}
        </div>
        {action != null ? <div data-slot="snackbar-action">{action}</div> : null}
        <button
          type="button"
          data-slot="snackbar-close"
          className="rounded-control px-(--minis-padding-control-sm) focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setIsOpen(false)}
        >
          Close
        </button>
      </div>
    </MinisPortal>
  )
}

export { Snackbar, snackbarVariants }
export type { SnackbarProps }
