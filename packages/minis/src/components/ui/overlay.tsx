import {
  FloatingFocusManager,
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from '@floating-ui/react'
import type { ComponentProps, KeyboardEvent, ReactElement, ReactNode, Ref } from 'react'
import { cloneElement, isValidElement, useEffect, useId, useRef } from 'react'

import { cn, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { usePresence } from '../../lib/presence'
import { MinisFloatingPortal, MinisPortal } from '../../primitives/portal'

const backdropVariants = tv({
  base: 'minis-motion-backdrop fixed inset-0 z-40 bg-black/50 backdrop-blur-sm',
})

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref != null) ref.current = value
}

type OverlaySurfaceProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: ReactNode
  placement: 'center' | 'bottom'
  surfaceClassName: string
  slot: string
}

function OverlaySurface({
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
}: OverlaySurfaceProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const { mounted, state } = usePresence(isOpen)
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen || !mounted) return
    const previous = document.activeElement
    dialogRef.current?.focus()
    function handleKey(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [isOpen, mounted, setIsOpen])

  if (!mounted) return null

  const placementClass =
    placement === 'center'
      ? 'minis-motion-dialog fixed top-1/2 left-1/2 z-50 w-[min(24rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2'
      : 'minis-motion-sheet fixed inset-x-0 bottom-0 z-50 pb-safe-bottom'

  return (
    <MinisPortal>
      <div
        data-slot={`${slot}-backdrop`}
        data-state={state}
        className={backdropVariants()}
        onClick={() => setIsOpen(false)}
      />
      <div
        ref={(node) => {
          dialogRef.current = node
          assignRef(ref, node)
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title != null ? titleId : undefined}
        data-slot={slot}
        data-state={state}
        tabIndex={-1}
        className={cn(placementClass, surfaceClassName, className)}
        {...props}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event)
          if (event.key === 'Escape') setIsOpen(false)
        }}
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
    </MinisPortal>
  )
}

type FloatingSurfaceProps = Omit<ComponentProps<'div'>, 'title' | 'content' | 'role'> & {
  trigger: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  mode: 'click' | 'hover'
  role: 'dialog' | 'tooltip'
  surfaceClassName: string
  slot: string
}

function FloatingSurface({
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  mode,
  role,
  surfaceClassName,
  slot,
  className,
  children,
  ref,
  ...props
}: FloatingSurfaceProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const { mounted, state } = usePresence(isOpen)
  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: mode === 'hover' ? 'top' : 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip(), shift({ padding: 8 })],
  })
  const click = useClick(context, { enabled: mode === 'click' })
  const hover = useHover(context, { enabled: mode === 'hover', move: false })
  const focus = useFocus(context, { enabled: mode === 'hover' })
  const dismiss = useDismiss(context)
  const roleProps = useRole(context, { role })
  const { getReferenceProps, getFloatingProps } = useInteractions([click, hover, focus, dismiss, roleProps])

  const triggerNode = isValidElement(trigger)
    ? cloneElement(trigger, {
        ref: refs.setReference,
        ...getReferenceProps(trigger.props as Record<string, unknown>),
      } as never)
    : trigger

  return (
    <>
      {triggerNode}
      {mounted ? (
        <MinisFloatingPortal>
          <FloatingFocusManager context={context} modal={false} initialFocus={mode === 'click' ? 0 : -1}>
            <div
              ref={(node) => {
                refs.setFloating(node)
                assignRef(ref, node)
              }}
              data-slot={slot}
              data-state={state}
              className={cn('minis-motion-float', surfaceClassName, className)}
              style={floatingStyles}
              {...getFloatingProps(props)}
            >
              {children}
            </div>
          </FloatingFocusManager>
        </MinisFloatingPortal>
      ) : null}
    </>
  )
}

export { FloatingSurface, OverlaySurface, assignRef, backdropVariants }
export type { FloatingSurfaceProps, OverlaySurfaceProps }
