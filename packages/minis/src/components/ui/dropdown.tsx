import type { Placement } from '@floating-ui/react'
import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, FocusEvent, ReactElement, ReactNode, Ref } from 'react'
import { cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

import { tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { FloatingSurface } from './floating'
import type { FloatingMenuCloseReason } from './floating'

const dropdownVariants = tv({
  base: 'max-h-[var(--minis-floating-available-height,calc(100vh-1rem))] max-w-[calc(100vw-1rem)] min-w-[var(--minis-floating-reference-width,0px)] overflow-y-auto rounded-surface border border-border bg-surface p-space-1 shadow-overlay',
})

const dropdownItemVariants = tv({
  base: 'flex min-h-control-md w-full items-center gap-space-2 rounded-control px-padding-control-md text-left text-size-subheadline-1 leading-subheadline-1 outline-none focus-visible:ring-2 focus-visible:ring-ring',
  variants: {
    disabled: {
      true: 'cursor-default text-muted-foreground',
      false: 'cursor-pointer text-foreground hover:bg-secondary',
    },
  },
  defaultVariants: { disabled: false },
})

type DropdownItem = {
  id: string
  label: string
  icon?: ReactNode
  disabled?: boolean
}

type DropdownProps = Omit<
  ComponentProps<'div'>,
  | 'children'
  | 'content'
  | 'id'
  | 'role'
  | 'style'
  | 'aria-controls'
  | 'aria-expanded'
  | 'aria-haspopup'
  | 'aria-label'
  | 'aria-labelledby'
> & {
  /** The native-button-like element that opens the action menu. */
  trigger: ReactElement
  /** Flat command items. Disabled items remain keyboard-focusable. */
  items: readonly DropdownItem[]
  /** Runs once for an enabled command. */
  onAction: (id: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  placement?: Placement
}

type TriggerProps = ComponentProps<'button'> & {
  loading?: boolean
  ref?: Ref<HTMLButtonElement>
}

type DropdownCloseReason = FloatingMenuCloseReason | 'action'

function getFocusableTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  return target.closest<HTMLElement>(
    'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"]):not([aria-disabled="true"]), [contenteditable="true"]',
  )
}

/** A flat anchored action menu with menu-button semantics and roving focus. */
function Dropdown({
  trigger,
  items,
  onAction,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  placement = 'bottom-start',
  className,
  onBlurCapture,
  ref,
  ...props
}: DropdownProps) {
  const generatedTriggerId = useId()
  const triggerProps = trigger.props as TriggerProps
  const triggerId =
    typeof triggerProps.id === 'string' && triggerProps.id.length > 0 ? triggerProps.id : generatedTriggerId
  const callerDisabled = triggerProps.disabled === true
  const callerAriaDisabled = triggerProps['aria-disabled'] === true || triggerProps['aria-disabled'] === 'true'
  const callerLoading =
    triggerProps.loading === true || triggerProps['aria-busy'] === true || triggerProps['aria-busy'] === 'true'
  const blocked = disabled || callerDisabled || callerAriaDisabled || callerLoading || items.length === 0
  const [requestedOpen, setRequestedOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen && !blocked,
    onChange: onOpenChange,
  })
  const effectiveOpen = requestedOpen && !blocked
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const itemElementsRef = useRef<Array<HTMLElement | null>>([])
  const itemLabelsRef = useRef<Array<string | null>>([])
  const pendingCloseReasonRef = useRef<DropdownCloseReason | null>(null)
  const pendingOutsideTargetRef = useRef<HTMLElement | null>(null)
  const previousEffectiveOpenRef = useRef(effectiveOpen)
  const triggerElementRef = useRef<HTMLButtonElement | null>(null)
  const lastSurfaceElementRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    itemLabelsRef.current = items.map((item) => item.label)
  }, [items])

  const setTriggerElement = useCallback((element: HTMLButtonElement | null) => {
    triggerElementRef.current = element
  }, [])
  const mergedTriggerRef = useMergeRefs([triggerProps.ref, setTriggerElement])
  const setSurfaceElement = useCallback((element: HTMLDivElement | null) => {
    if (element) lastSurfaceElementRef.current = element
  }, [])
  const mergedSurfaceRef = useMergeRefs([ref, setSurfaceElement])

  const requestOpenChange = useCallback(
    (next: boolean) => {
      if (next && blocked) return
      setRequestedOpen(next)
    },
    [blocked, setRequestedOpen],
  )
  const handleCloseRequest = useCallback((reason: FloatingMenuCloseReason | undefined, event?: Event) => {
    if (pendingCloseReasonRef.current == null) pendingCloseReasonRef.current = reason ?? null
    if (reason === 'outside-press') pendingOutsideTargetRef.current = getFocusableTarget(event?.target ?? null)
  }, [])

  const focusTrigger = useCallback(() => {
    const triggerElement = triggerElementRef.current
    if (
      !triggerElement?.isConnected ||
      blocked ||
      triggerElement.disabled ||
      triggerElement.getAttribute('aria-disabled') === 'true' ||
      triggerElement.getAttribute('aria-busy') === 'true'
    ) {
      return
    }
    triggerElement.focus({ preventScroll: true })
  }, [blocked])

  useEffect(() => {
    const wasOpen = previousEffectiveOpenRef.current
    previousEffectiveOpenRef.current = effectiveOpen
    if (!wasOpen && effectiveOpen) {
      pendingCloseReasonRef.current = null
      pendingOutsideTargetRef.current = null
      return
    }
    if (wasOpen && !effectiveOpen) {
      if (blocked && requestedOpen) {
        pendingCloseReasonRef.current = null
        pendingOutsideTargetRef.current = null
        setRequestedOpen(false)
        return
      }

      const reason = pendingCloseReasonRef.current
      pendingCloseReasonRef.current = null
      if (reason === 'escape-key' || reason === 'host-back') {
        pendingOutsideTargetRef.current = null
        requestAnimationFrame(focusTrigger)
        return
      }
      if (reason === 'outside-press' || reason === 'action' || reason === 'focus-out') {
        const outsideTarget = pendingOutsideTargetRef.current
        pendingOutsideTargetRef.current = null
        requestAnimationFrame(() => {
          const triggerElement = triggerElementRef.current
          const documentElement = triggerElement?.ownerDocument
          const activeElement = documentElement?.activeElement
          const stayedInMenu =
            activeElement instanceof HTMLElement && lastSurfaceElementRef.current?.contains(activeElement)
          if (
            activeElement === documentElement?.body ||
            activeElement === documentElement?.documentElement ||
            stayedInMenu
          ) {
            if (outsideTarget?.isConnected && !outsideTarget.matches(':disabled,[aria-disabled="true"]')) {
              outsideTarget.focus({ preventScroll: true })
              if (documentElement?.activeElement === outsideTarget) return
            }
            if (reason !== 'focus-out') focusTrigger()
          }
        })
      }
    }
  }, [blocked, effectiveOpen, focusTrigger, requestedOpen, setRequestedOpen])

  const handleBlurCapture = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      onBlurCapture?.(event)
      if (event.defaultPrevented) return
      const relatedTarget = event.relatedTarget
      if (
        relatedTarget instanceof HTMLElement &&
        (lastSurfaceElementRef.current?.contains(relatedTarget) ||
          relatedTarget.hasAttribute('data-floating-ui-focus-guard'))
      ) {
        return
      }
      pendingOutsideTargetRef.current = getFocusableTarget(relatedTarget)
      queueMicrotask(() => {
        const activeElement = triggerElementRef.current?.ownerDocument.activeElement
        if (activeElement instanceof HTMLElement && lastSurfaceElementRef.current?.contains(activeElement)) return
        if (activeElement instanceof HTMLElement && activeElement.hasAttribute('data-floating-ui-focus-guard')) return
        pendingCloseReasonRef.current ??= 'focus-out'
        setRequestedOpen(false)
      })
    },
    [onBlurCapture, setRequestedOpen],
  )

  const handleAction = (item: DropdownItem) => {
    if (item.disabled) return
    onAction(item.id)
    pendingCloseReasonRef.current = 'action'
    setRequestedOpen(false)
  }

  const menu = {
    elementsRef: itemElementsRef,
    labelsRef: itemLabelsRef,
    activeIndex,
    onNavigate: setActiveIndex,
    onCloseRequest: handleCloseRequest,
  }
  const menuTrigger = cloneElement(trigger as ReactElement<TriggerProps>, {
    id: triggerId,
    disabled: disabled || callerDisabled,
    ref: mergedTriggerRef,
  })

  return (
    <FloatingSurface
      {...props}
      ref={mergedSurfaceRef}
      mode="click"
      role="menu"
      slot="dropdown"
      trigger={menuTrigger}
      open={effectiveOpen}
      onOpenChange={requestOpenChange}
      placement={placement}
      surfaceClassName={dropdownVariants({ className })}
      matchTriggerWidth
      menu={menu}
      onBlurCapture={handleBlurCapture}
    >
      {items.map((item, index) => (
        <button
          key={item.id}
          ref={(element) => {
            itemElementsRef.current[index] = element
          }}
          type="button"
          role="menuitem"
          aria-disabled={item.disabled || undefined}
          data-slot="dropdown-item"
          data-disabled={item.disabled ? '' : undefined}
          tabIndex={activeIndex === index ? 0 : -1}
          className={dropdownItemVariants({ disabled: item.disabled })}
          onClick={() => handleAction(item)}
        >
          {item.icon ? (
            <span
              data-slot="dropdown-item-icon"
              aria-hidden="true"
              className="flex size-icon-md shrink-0 items-center justify-center"
            >
              {item.icon}
            </span>
          ) : null}
          <span data-slot="dropdown-item-label">{item.label}</span>
        </button>
      ))}
    </FloatingSurface>
  )
}

export { Dropdown, dropdownVariants }
export type { DropdownItem, DropdownProps }
