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
  useMergeRefs,
  useRole,
} from '@floating-ui/react'
import type { Placement } from '@floating-ui/react'
import type { ComponentProps, CSSProperties, ReactElement, Ref, MouseEventHandler } from 'react'
import { cloneElement } from 'react'

import { useHostBackButton } from '../../hooks/use-host-back-button'
import { cn } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { usePresence } from '../../lib/presence'
import { MinisFloatingPortal } from '../../primitives/portal'

const floatMiddleware = [offset(8), flip(), shift({ padding: 8 })]

/**
 * The shared popover and tooltip surface. The outer floating element owns the
 * positioning (Floating UI inline transform, `data-slot`, `data-state`, and
 * `z-50`) and is never animated; an inner `<slot>-content` element carries the
 * motion class and the surface styling so keyframes cannot override the
 * positioning transform. The trigger keeps its caller `ref` and gains the
 * interaction handlers and the `aria-describedby` link.
 */
interface FloatingSurfaceProps extends Omit<ComponentProps<'div'>, 'title' | 'content' | 'role' | 'style'> {
  /** The single element that opens the surface. */
  trigger: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** `hover` follows the tooltip recipe, `click` the popover recipe. */
  mode: 'hover' | 'click'
  role: 'dialog' | 'tooltip'
  placement: Placement
  /** Hover open/close delay in milliseconds; `0` opens immediately. */
  delay?: number | { open?: number; close?: number }
  surfaceClassName: string
  slot: string
  style?: CSSProperties
}

function FloatingSurface({
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  mode,
  role,
  placement,
  delay,
  surfaceClassName,
  slot,
  className,
  children,
  style,
  ref,
  ...props
}: FloatingSurfaceProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const { mounted, state } = usePresence(isOpen)
  const backButton = useHostBackButton(() => setIsOpen(false), mode === 'click' && isOpen)
  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: floatMiddleware,
  })
  const click = useClick(context, { enabled: mode === 'click' })
  const hover = useHover(context, { enabled: mode === 'hover', move: false, mouseOnly: true, delay })
  const focus = useFocus(context, { enabled: mode === 'hover' })
  const dismiss = useDismiss(context, mode === 'hover' ? { referencePress: true, referencePressEvent: 'click' } : {})
  const roleProps = useRole(context, { role })
  const { getReferenceProps, getFloatingProps } = useInteractions([click, hover, focus, dismiss, roleProps])

  const triggerProps = trigger.props as Record<string, unknown> & { ref?: Ref<unknown>; onClick?: MouseEventHandler }
  const mergedTriggerRef = useMergeRefs([refs.setReference, triggerProps.ref])
  const mergedFloatingRef = useMergeRefs([refs.setFloating, ref])
  const { onClick, ...rest } = triggerProps
  const referenceProps = getReferenceProps({ ...rest, ref: mergedTriggerRef })
  if (typeof onClick === 'function') {
    const activate = referenceProps.onClick as MouseEventHandler | undefined
    referenceProps.onClick = ((event) => {
      onClick(event)
      if (!event.defaultPrevented) activate?.(event)
    }) satisfies MouseEventHandler
  }
  const tooltipId = roleProps.reference?.['aria-describedby']
  if (tooltipId && triggerProps['aria-describedby']) {
    referenceProps['aria-describedby'] = `${triggerProps['aria-describedby']} ${tooltipId}`
  }
  const triggerNode = cloneElement(trigger, referenceProps)

  const floating = (
    <div
      ref={mergedFloatingRef}
      data-slot={slot}
      data-state={state}
      data-placement={context.placement}
      className="z-50"
      style={{ ...floatingStyles, ...style }}
      {...getFloatingProps(props)}
    >
      <div data-slot={`${slot}-content`} className={cn('minis-motion-float', surfaceClassName, className)}>
        {children}
      </div>
    </div>
  )

  return (
    <>
      {triggerNode}
      {backButton}
      {mounted ? (
        <MinisFloatingPortal>
          {mode === 'click' ? (
            <FloatingFocusManager context={context} modal={false}>
              {floating}
            </FloatingFocusManager>
          ) : (
            floating
          )}
        </MinisFloatingPortal>
      ) : null}
    </>
  )
}

export { FloatingSurface, floatMiddleware }
export type { FloatingSurfaceProps }
