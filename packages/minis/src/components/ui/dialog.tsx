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

import { cn, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { usePresence } from '../../lib/presence'
import { MinisFloatingPortal } from '../../primitives/portal'

const backdropVariants = tv({
  base: 'minis-motion-backdrop fixed inset-0 z-40 bg-black/50 backdrop-blur-sm',
})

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
  const titleId = useId()
  const { refs, context } = useFloating({ open: isOpen, onOpenChange: setIsOpen })
  const dismiss = useDismiss(context, { escapeKey: true, outsidePress: false })
  const { getFloatingProps } = useInteractions([dismiss])
  const dialogRef = useMergeRefs([refs.setFloating, ref])

  if (!mounted) return null

  const motionClass = placement === 'center' ? 'minis-motion-dialog' : 'minis-motion-sheet'
  const placementClass = placement === 'center' ? 'w-[min(24rem,calc(100%-2rem))]' : 'w-full pb-safe-bottom'

  return (
    <MinisFloatingPortal>
      <FloatingOverlay
        lockScroll
        data-slot={`${slot}-backdrop`}
        data-state={state}
        className={cn(
          backdropVariants(),
          'flex',
          placement === 'center' ? 'items-center justify-center p-(--minis-space-4)' : 'items-end justify-center',
        )}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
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
            className={cn(motionClass, placementClass, surfaceClassName, className)}
          >
            {title != null ? (
              <div
                data-slot={`${slot}-title`}
                id={titleId}
                className="text-(length:--minis-font-size-headline) leading-(--minis-line-height-headline) font-(weight:--minis-font-weight-2)"
              >
                {title}
              </div>
            ) : null}
            {children}
          </div>
        </FloatingFocusManager>
      </FloatingOverlay>
    </MinisFloatingPortal>
  )
}

export { DialogSurface, backdropVariants }
export type { DialogSurfaceProps }
