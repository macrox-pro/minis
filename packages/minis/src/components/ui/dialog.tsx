import {
  FloatingFocusManager,
  FloatingOverlay,
  useDismiss,
  useFloating,
  useInteractions,
  useMergeRefs,
} from '@floating-ui/react'
import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'

import { useHostBackButton } from '../../hooks/use-host-back-button'
import { cn, defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { usePresence } from '../../lib/presence'
import { MinisFloatingPortal } from '../../primitives/portal'

const backdropVariants = tv({
  base: 'minis-motion-backdrop fixed inset-0 z-40 bg-black/50 backdrop-blur-sm',
})

const dialogRecipe = defineVariants({
  slots: {
    backdrop: 'flex',
    surface: 'max-h-full min-h-0 min-w-0 overflow-y-auto overscroll-contain [overflow-wrap:anywhere]',
    title: 'text-size-headline leading-headline font-weight-2',
  },
  variants: {
    placement: {
      center: {
        backdrop: 'items-center justify-center p-space-4',
        surface: 'minis-motion-dialog w-[min(24rem,calc(100%-2rem))]',
      },
      bottom: {
        backdrop: 'items-end justify-center',
        surface: 'minis-motion-sheet w-full',
      },
    },
  },
  defaultVariants: { placement: 'center' },
})

const dialogSlotVariants = tv(dialogRecipe)

/**
 * The shared modal surface behind Modal, Sheet, and ActionSheet. One
 * `FloatingOverlay lockScroll` backdrop closes on a direct mousedown press,
 * Escape closes exactly once through Floating UI's dismissal, and the modal
 * `FloatingFocusManager` traps focus and returns it on close. The dialog
 * element is positioned by its centering wrapper, so no keyframe or utility
 * ever translates it: the dialog keyframes only scale.
 */
interface DialogSurfaceProps extends Omit<ComponentProps<'div'>, 'title'> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  dismissible?: boolean
  title?: ReactNode
  /** `center` renders the centered dialog, `bottom` the full-width sheet. */
  placement: 'center' | 'bottom'
  surfaceClassName: string
  slot: string
}

function DialogSurface({
  open,
  defaultOpen = false,
  onOpenChange,
  dismissible = true,
  title,
  placement,
  surfaceClassName,
  slot,
  className,
  children,
  ref,
  onKeyDown,
  ...props
}: DialogSurfaceProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const { mounted, state } = usePresence(isOpen)
  const backButton = useHostBackButton(() => {
    if (dismissible) setIsOpen(false)
  }, isOpen)
  const titleId = useId()
  const { refs, context } = useFloating({
    open: isOpen,
    onOpenChange(next, event) {
      if (!event?.defaultPrevented) setIsOpen(next)
    },
  })
  const dismiss = useDismiss(context, { escapeKey: dismissible, outsidePress: false })
  const { getFloatingProps } = useInteractions([dismiss])
  const dialogRef = useMergeRefs([refs.setFloating, ref])
  const slots = dialogSlotVariants({ placement })

  if (!mounted) return null

  return (
    <>
      {backButton}
      <MinisFloatingPortal>
        <FloatingOverlay
          lockScroll
          data-slot={`${slot}-backdrop`}
          data-state={state}
          className={cn(backdropVariants(), slots.backdrop())}
          onMouseDown={(event) => {
            if (dismissible && event.target === event.currentTarget) setIsOpen(false)
          }}
        >
          <FloatingFocusManager context={context} modal>
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={title != null ? titleId : undefined}
              data-slot={slot}
              data-state={state}
              tabIndex={-1}
              {...getFloatingProps(props as ComponentProps<'div'>)}
              onKeyDown={onKeyDown}
              className={cn(slots.surface(), surfaceClassName, className)}
            >
              {title != null ? (
                <div data-slot={`${slot}-title`} id={titleId} className={slots.title()}>
                  {title}
                </div>
              ) : null}
              {children}
            </div>
          </FloatingFocusManager>
        </FloatingOverlay>
      </MinisFloatingPortal>
    </>
  )
}

export { DialogSurface, backdropVariants }
export type { DialogSurfaceProps }
