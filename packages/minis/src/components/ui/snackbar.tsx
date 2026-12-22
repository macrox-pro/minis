import type { ComponentProps, ReactNode } from 'react'
import { useEffect } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { usePresence } from '../../lib/presence'
import { MinisPortal } from '../../primitives/portal'
import { CloseIcon } from './icons'
import { IconButton } from './icon-button'

const snackbarVariants = tv({
  base: 'minis-motion-snackbar fixed inset-x-(--minis-space-4) bottom-(--minis-space-4) z-50 mb-safe-bottom inline-flex min-h-control-md items-center gap-(--minis-space-2) rounded-surface bg-foreground px-(--minis-space-4) py-(--minis-space-2) text-background shadow-(--minis-shadow-overlay)',
})

const snackbarRecipe = defineVariants({
  slots: {
    before: 'shrink-0 [&_svg]:size-icon-md',
    content: 'min-w-0 flex-1',
    close: 'shrink-0 bg-transparent text-current hover:bg-background/10',
  },
})

const snackbarSlotVariants = tv(snackbarRecipe)

/** A transient status toast pinned to the viewport bottom with an `overlay` elevation. */
type SnackbarProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Auto-close delay in milliseconds; `0` disables it. Default `4000`. */
  duration?: number
  /** Leading icon slot. */
  before?: ReactNode
  /** Trailing action slot rendered before the close control. */
  action?: ReactNode
}

/** The transient status toast; the close control is an icon button named Close. */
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
  const slots = snackbarSlotVariants()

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
          <div data-slot="snackbar-before" className={slots.before()}>
            {before}
          </div>
        ) : null}
        <div data-slot="snackbar-content" className={slots.content()}>
          {children}
        </div>
        {action != null ? <div data-slot="snackbar-action">{action}</div> : null}
        <IconButton
          size="sm"
          aria-label="Close"
          data-slot="snackbar-close"
          className={slots.close()}
          onClick={() => setIsOpen(false)}
        >
          <CloseIcon />
        </IconButton>
      </div>
    </MinisPortal>
  )
}

export { Snackbar, snackbarVariants }
export type { SnackbarProps }
