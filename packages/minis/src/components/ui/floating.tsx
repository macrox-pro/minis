import {
  FloatingFocusManager,
  FloatingArrow,
  autoUpdate,
  arrow,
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
  useListNavigation,
  useMergeRefs,
  useRole,
  useTypeahead,
} from '@floating-ui/react'
import type { OpenChangeReason, Placement, ReferenceType } from '@floating-ui/react'
import type { ComponentProps, CSSProperties, MutableRefObject, ReactElement, Ref, MouseEventHandler } from 'react'
import { Children, cloneElement, isValidElement, useCallback, useMemo, useRef, useState } from 'react'

import { useHostBackButton } from '../../hooks/use-host-back-button'
import { cn } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { usePresence } from '../../lib/presence'
import { MinisFloatingPortal } from '../../primitives/portal'

const gutter = 8
const floatMiddleware = [offset(gutter), flip(), shift({ padding: gutter })]

type FloatingMenuCloseReason = OpenChangeReason | 'host-back'

interface FloatingMenuOptions {
  /** Ordered DOM elements used for real roving focus. */
  elementsRef: MutableRefObject<Array<HTMLElement | null>>
  /** Ordered labels used for typeahead. */
  labelsRef: MutableRefObject<Array<string | null>>
  activeIndex: number | null
  onNavigate: (index: number | null) => void
  onCloseRequest: (reason: FloatingMenuCloseReason | undefined, event?: Event) => void
}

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
  role?: 'dialog' | 'tooltip' | 'menu'
  placement: Placement
  /** Hover open/close delay in milliseconds; `0` opens immediately. */
  delay?: number | { open?: number; close?: number }
  surfaceClassName: string
  slot: string
  style?: CSSProperties
  /** Exposes the reference width and available height as CSS variables for matching popups. */
  matchTriggerWidth?: boolean
  /** Constrains the outer floating surface to its available viewport width. */
  constrainWidth?: boolean
  /** Returns true when an outside press target belongs to the control and must keep the surface open. */
  ignoreOutsidePress?: (target: EventTarget | null) => boolean
  /** Leaves focus on the reference instead of moving it into the floating surface. */
  manageFocus?: boolean
  /** Adds the decorative Tooltip arrow; private to the shared Tooltip path. */
  showArrow?: boolean
  /** Blocks outside, Escape, focus-out, and host Back close requests. */
  dismissible?: boolean
  /** Adds the internal menu navigation and dismissal contract. */
  menu?: FloatingMenuOptions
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
  constrainWidth = false,
  ignoreOutsidePress,
  manageFocus = true,
  showArrow = false,
  dismissible = true,
  menu,
  ...props
}: FloatingSurfaceProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [strategy, setStrategy] = useState<'absolute' | 'fixed'>('absolute')
  const { mounted, state } = usePresence(isOpen)
  const requestOpenChange = useCallback(
    (next: boolean, event?: Event, reason?: OpenChangeReason | 'host-back') => {
      // List navigation prevents arrow-key defaults to suppress page scrolling
      // before asking the surface to open. Other caller-cancelled requests stay
      // cancelled.
      if (event?.defaultPrevented && reason !== 'list-navigation') return
      if (!next) menu?.onCloseRequest(reason, event)
      setIsOpen(next)
    },
    [menu, setIsOpen],
  )
  const backButton = useHostBackButton(
    () => {
      if (dismissible) requestOpenChange(false, undefined, 'host-back')
    },
    mode !== 'hover' && isOpen,
  )
  const [arrowElement, setArrowElement] = useState<SVGSVGElement | null>(null)
  const emptyElementsRef = useRef<Array<HTMLElement | null>>([])
  const emptyLabelsRef = useRef<Array<string | null>>([])
  const middleware = useMemo(
    () => [
      ...floatMiddleware,
      ...(showArrow && arrowElement ? [arrow({ element: arrowElement, padding: 8 })] : []),
      ...(matchTriggerWidth
        ? [
            size({
              apply({ rects, elements, availableHeight }) {
                elements.floating.style.setProperty('--minis-floating-reference-width', `${rects.reference.width}px`)
                elements.floating.style.setProperty('--minis-floating-available-height', `${availableHeight}px`)
              },
            }),
          ]
        : []),
      ...(constrainWidth
        ? [
            size({
              padding: gutter,
              apply({ availableWidth, elements }) {
                elements.floating.style.maxWidth = `${Math.max(0, availableWidth)}px`
              },
            }),
          ]
        : []),
    ],
    [arrowElement, constrainWidth, matchTriggerWidth, showArrow],
  )
  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: requestOpenChange,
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
  const listNavigation = useListNavigation(context, {
    listRef: menu?.elementsRef ?? emptyElementsRef,
    activeIndex: menu?.activeIndex ?? null,
    onNavigate: menu?.onNavigate,
    enabled: menu !== undefined,
    focusItemOnOpen: true,
    openOnArrowKeyDown: true,
    disabledIndices: [],
    loop: true,
  })
  const typeahead = useTypeahead(context, {
    listRef: menu?.labelsRef ?? emptyLabelsRef,
    activeIndex: menu?.activeIndex ?? null,
    onMatch: menu?.onNavigate,
    enabled: menu !== undefined,
  })
  const dismiss = useDismiss(
    context,
    mode === 'hover'
      ? { escapeKey: dismissible, referencePress: true, referencePressEvent: 'click' }
      : {
          escapeKey: dismissible,
          outsidePress: dismissible ? (event) => !(ignoreOutsidePress?.(event.target) ?? false) : false,
        },
  )
  const roleProps = useRole(context, { role: role ?? 'dialog', enabled: role !== undefined })
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    click,
    hover,
    focus,
    dismiss,
    roleProps,
    listNavigation,
    typeahead,
  ])

  const triggerProps = trigger.props as Record<string, unknown> & {
    ref?: Ref<unknown>
    onClick?: MouseEventHandler
    onKeyDown?: ComponentProps<'button'>['onKeyDown']
  }
  const mergedTriggerRef = useMergeRefs([refs.setReference, triggerProps.ref, detectStrategy])
  const mergedFloatingRef = useMergeRefs([refs.setFloating, ref])
  const { onClick, onKeyDown, ...rest } = triggerProps
  const referenceProps = getReferenceProps({ ...rest, ref: mergedTriggerRef })
  // An explicit trigger contract (a listbox button instead of a dialog button) wins over useRole defaults.
  if (role !== 'menu') {
    for (const key of ['aria-haspopup', 'aria-controls'] as const) {
      if (triggerProps[key] !== undefined) referenceProps[key] = triggerProps[key]
    }
  }
  if (typeof onClick === 'function') {
    const activate = referenceProps.onClick as MouseEventHandler | undefined
    referenceProps.onClick = ((event) => {
      onClick(event)
      if (!event.defaultPrevented) activate?.(event)
    }) satisfies MouseEventHandler
  }
  if (typeof onKeyDown === 'function') {
    const handleKeyDown = referenceProps.onKeyDown as ComponentProps<'button'>['onKeyDown']
    referenceProps.onKeyDown = ((event) => {
      onKeyDown(event)
      if (!event.defaultPrevented) handleKeyDown?.(event)
    }) satisfies NonNullable<ComponentProps<'button'>['onKeyDown']>
  }
  const tooltipId = roleProps.reference?.['aria-describedby']
  if (tooltipId && triggerProps['aria-describedby']) {
    referenceProps['aria-describedby'] = `${triggerProps['aria-describedby']} ${tooltipId}`
  }
  const triggerNode = cloneElement(trigger, referenceProps)
  const surfaceChildren = menu
    ? Children.map(children, (child) => {
        if (!isValidElement(child)) return child
        const childProps = getItemProps(child.props as ComponentProps<'button'>) as Partial<ComponentProps<'button'>>
        return cloneElement(child as ReactElement<ComponentProps<'button'>>, childProps)
      })
    : children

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
      {showArrow ? (
        <FloatingArrow
          ref={setArrowElement}
          context={context}
          aria-hidden="true"
          data-slot={`${slot}-arrow`}
          className="text-foreground"
          fill="currentColor"
          width={12}
          height={6}
        />
      ) : null}
      <div
        data-slot={`${slot}-content`}
        data-state={state}
        className={cn('minis-motion-float', surfaceClassName, className)}
      >
        {surfaceChildren}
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
            <FloatingFocusManager
              context={context}
              modal={false}
              initialFocus={menu ? -1 : 0}
              closeOnFocusOut={menu !== undefined || dismissible}
              returnFocus={menu === undefined}
            >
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
export type { FloatingMenuCloseReason, FloatingSurfaceProps }
