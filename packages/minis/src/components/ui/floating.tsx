import {
  FloatingFocusManager,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
  useRole,
} from '@floating-ui/react'
import type { Placement, ReferenceType } from '@floating-ui/react'
import type { ComponentProps, CSSProperties, ReactElement, Ref, MouseEventHandler } from 'react'
import { cloneElement, useCallback, useMemo, useState } from 'react'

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
  mode: 'hover' | 'click' | 'manual'
  role?: 'dialog' | 'tooltip'
  placement: Placement
  /** Hover open/close delay in milliseconds; `0` opens immediately. */
  delay?: number | { open?: number; close?: number }
  surfaceClassName: string
  slot: string
  style?: CSSProperties
  /** Exposes the reference width and available height as CSS variables for matching popups. */
  matchTriggerWidth?: boolean
  /** Returns true when an outside press target belongs to the control and must keep the surface open. */
  ignoreOutsidePress?: (target: EventTarget | null) => boolean
  /** Leaves focus on the reference instead of moving it into the floating surface. */
  manageFocus?: boolean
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
  matchTriggerWidth = false,
  ignoreOutsidePress,
  manageFocus = true,
  ...props
}: FloatingSurfaceProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [strategy, setStrategy] = useState<'absolute' | 'fixed'>('absolute')
  const { mounted, state } = usePresence(isOpen)
  const backButton = useHostBackButton(() => setIsOpen(false), mode !== 'hover' && isOpen)
  const middleware = useMemo(
    () =>
      matchTriggerWidth
        ? [
            ...floatMiddleware,
            size({
              apply({ rects, elements, availableHeight }) {
                elements.floating.style.setProperty('--minis-floating-reference-width', `${rects.reference.width}px`)
                elements.floating.style.setProperty('--minis-floating-available-height', `${availableHeight}px`)
              },
            }),
          ]
        : floatMiddleware,
    [matchTriggerWidth],
  )
  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement,
    strategy,
    whileElementsMounted: autoUpdate,
    middleware,
  })
  // Sticky/fixed triggers stay in the viewport, so absolute positioning would lag a frame behind page scroll.
  const detectStrategy = useCallback((node: ReferenceType | null) => {
    if (!(node instanceof Element)) return
    let current: Element | null = node
    let anchored = false
    while (current) {
      const position = getComputedStyle(current).position
      if (position === 'fixed' || position === 'sticky') {
        anchored = true
        break
      }
      current = current.parentElement
    }
    setStrategy(anchored ? 'fixed' : 'absolute')
  }, [])
  const click = useClick(context, { enabled: mode === 'click' })
  const hover = useHover(context, { enabled: mode === 'hover', move: false, mouseOnly: true, delay })
  const focus = useFocus(context, { enabled: mode === 'hover' })
  const dismiss = useDismiss(
    context,
    mode === 'hover'
      ? { referencePress: true, referencePressEvent: 'click' }
      : { outsidePress: (event) => !(ignoreOutsidePress?.(event.target) ?? false) },
  )
  const roleProps = useRole(context, { role: role ?? 'dialog', enabled: role !== undefined })
  const { getReferenceProps, getFloatingProps } = useInteractions([click, hover, focus, dismiss, roleProps])

  const triggerProps = trigger.props as Record<string, unknown> & { ref?: Ref<unknown>; onClick?: MouseEventHandler }
  const mergedTriggerRef = useMergeRefs([refs.setReference, triggerProps.ref, detectStrategy])
  const mergedFloatingRef = useMergeRefs([refs.setFloating, ref])
  const { onClick, ...rest } = triggerProps
  const referenceProps = getReferenceProps({ ...rest, ref: mergedTriggerRef })
  // An explicit trigger contract (a listbox button instead of a dialog button) wins over useRole defaults.
  for (const key of ['aria-haspopup', 'aria-controls'] as const) {
    if (triggerProps[key] !== undefined) referenceProps[key] = triggerProps[key]
  }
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
      <div
        data-slot={`${slot}-content`}
        data-state={state}
        className={cn('minis-motion-float', surfaceClassName, className)}
      >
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
          {mode !== 'hover' && manageFocus ? (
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
