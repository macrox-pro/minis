import {
  FloatingFocusManager,
  FloatingOverlay,
  useDismiss,
  useFloating,
  useInteractions,
  useMergeRefs,
} from '@floating-ui/react'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { useId, useLayoutEffect, useRef, useState } from 'react'

import { useHostBackButton } from '../../hooks/use-host-back-button'
import { cn, defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { awaitOwnedExit } from '../../lib/exit-animation'
import { motionStyle } from '../../lib/timing'
import { MinisFloatingPortal, usePortalTarget } from '../../primitives/portal'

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
  motion?: { enter?: number; exit?: number }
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
  motion,
  placement,
  surfaceClassName,
  slot,
  className,
  children,
  ref,
  style,
  onKeyDown,
  ...props
}: DialogSurfaceProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [mounted, setMounted] = useState(isOpen)
  const portalTarget = usePortalTarget()
  const exitGenerationRef = useRef(0)
  const backdropRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  if (isOpen && !mounted) setMounted(true)
  const state = isOpen ? ('open' as const) : ('closed' as const)
  const motionVariables = motionStyle(motion, {
    enter: placement === 'center' ? '--minis-dialog-in-duration' : '--minis-sheet-in-duration',
    exit: placement === 'center' ? '--minis-dialog-out-duration' : '--minis-sheet-out-duration',
  })
  const backdropMotionVariables = motionStyle(motion, {
    enter: '--minis-backdrop-in-duration',
    exit: '--minis-backdrop-out-duration',
  })
  const ownedMotionStyle = { ...backdropMotionVariables, ...motionVariables }
  useLayoutEffect(() => {
    if (isOpen || !mounted || !portalTarget) return undefined
    const generation = (exitGenerationRef.current += 1)
    let remaining = 2
    const isCurrent = () => exitGenerationRef.current === generation
    const finishLayer = () => {
      remaining -= 1
      if (remaining === 0 && isCurrent()) setMounted(false)
    }
    const exitName = placement === 'center' ? 'minis-dialog-out' : 'minis-sheet-out'
    awaitOwnedExit(backdropRef.current, 'minis-fade-out', isCurrent, finishLayer)
    awaitOwnedExit(surfaceRef.current, exitName, isCurrent, finishLayer)
    return () => {
      exitGenerationRef.current += 1
    }
  }, [isOpen, mounted, placement, portalTarget])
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
  const dialogRef = useMergeRefs([refs.setFloating, ref, surfaceRef])
  const slots = dialogSlotVariants({ placement })

  if (!mounted) return null

  return (
    <>
      {backButton}
      <MinisFloatingPortal>
        <FloatingOverlay
          ref={backdropRef}
          lockScroll
          data-slot={`${slot}-backdrop`}
          data-state={state}
          className={cn(backdropVariants(), slots.backdrop())}
          style={ownedMotionStyle as CSSProperties}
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
              {...getFloatingProps({ ...props, style: { ...style, ...ownedMotionStyle } } as ComponentProps<'div'>)}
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
