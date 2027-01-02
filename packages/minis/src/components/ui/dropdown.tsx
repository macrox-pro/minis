import { FloatingNode, FloatingTree, useFloatingNodeId, useMergeRefs } from '@floating-ui/react'
import type { Placement } from '@floating-ui/react'
import type { ComponentProps, FocusEvent, KeyboardEvent, PointerEvent, ReactElement, ReactNode, Ref } from 'react'
import {
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS } from '../../lib/labels'
import { DEFAULT_TIMING, normalizeTimingMs } from '../../lib/timing'
import { useMediaQuery } from '../../lib/use-media-query'
import { FloatingSurface } from './floating'
import type { FloatingMenuCloseReason } from './floating'

const dropdownVariants = tv({
  base: 'max-h-[var(--minis-floating-available-height,calc(100vh-1rem))] max-w-[calc(100vw-1rem)] min-w-[var(--minis-floating-reference-width,0px)] overflow-y-auto rounded-surface border border-border bg-surface p-space-1 shadow-overlay',
})

const dropdownItemVariants = tv({
  base: 'flex min-h-control-md w-full min-w-0 items-center gap-space-2 rounded-control px-padding-control-md text-left text-size-subheadline-1 leading-subheadline-1 outline-none focus-visible:ring-2 focus-visible:ring-ring',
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
  items?: readonly DropdownItem[]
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
  /** Commands can contain nested branches. Disabled items stay focusable but inert. */
  items: readonly DropdownItem[]
  /** Runs once for an enabled leaf command. */
  onAction: (id: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  placement?: Placement
  /** Visible mobile drill-down Back label. */
  backLabel?: string
  /** Typeahead buffer reset in milliseconds; defaults to Floating UI's 750ms. */
  typeaheadDelay?: number
  /** Per-surface enter and exit durations in milliseconds. */
  motion?: { enter?: number; exit?: number } | undefined
}

type TriggerProps = ComponentProps<'button'> & {
  loading?: boolean
  ref?: Ref<HTMLButtonElement>
}

type FocusRequest = { kind: 'root' } | { kind: 'item'; id: string }
type DropdownClickEvent = Parameters<NonNullable<ComponentProps<'button'>['onClick']>>[0]
type DropdownCloseReason = FloatingMenuCloseReason | 'action'

type DropdownContextValue = {
  effectiveOpen: boolean
  openPath: readonly string[]
  focusRequest: FocusRequest | null
  mobile: boolean
  rtl: boolean
  backLabel: string
  motion: { enter?: number; exit?: number } | undefined
  typeaheadDelay?: number
  setPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  consumePointerMode: () => void
  openBranch: (item: DropdownItem, depth: number, focusIndex?: number) => void
  closeBranch: (id: string, depth: number) => void
  closeOneLevel: () => boolean
  activate: (item: DropdownItem) => void
  recordFocusedItem: (id: string) => void
  requestFocus: (request: FocusRequest) => void
  clearFocusRequest: () => void
  setTouchMode: (touch: boolean) => void
  surfaceElementsRef: React.MutableRefObject<Set<HTMLDivElement>>
  rowElementsRef: React.MutableRefObject<Map<string, HTMLButtonElement>>
  handleBlurCapture: (event: FocusEvent<HTMLDivElement>) => void
  hostBack: () => void
  handleRootCloseRequest: (reason: FloatingMenuCloseReason | undefined, event?: Event) => boolean | void
  requestOpenChange: (next: boolean) => void
  onMenuItemKeyDown: (event: KeyboardEvent<HTMLButtonElement>, depth: number) => boolean
  handleKeyDownCapture: (event: KeyboardEvent<HTMLDivElement>) => void
}

type DropdownLevelProps = Omit<ComponentProps<'button'>, 'children' | 'type'> & {
  trigger: ReactElement
  items: readonly DropdownItem[]
  depth: number
  branchItem?: DropdownItem
  root?: boolean
  placement?: Placement
  rootProps?: Omit<
    DropdownProps,
    | 'trigger'
    | 'items'
    | 'onAction'
    | 'open'
    | 'defaultOpen'
    | 'onOpenChange'
    | 'disabled'
    | 'placement'
    | 'backLabel'
    | 'typeaheadDelay'
    | 'motion'
    | 'className'
    | 'ref'
    | 'onBlurCapture'
  >
  rootRef?: Ref<HTMLDivElement>
  onTriggerReferenceChange?: (node: Element | null) => void
  referenceOverrides?: Partial<ComponentProps<'button'>>
  surfaceClassName?: string
  rowRef?: (element: HTMLButtonElement | null) => void
  onRowClick?: ComponentProps<'button'>['onClick']
  onRootBlurCapture?: ComponentProps<'div'>['onBlurCapture']
}

type MenuEntry = { kind: 'back'; key: string; label: string } | { kind: 'item'; item: DropdownItem }

const DropdownContext = createContext<DropdownContextValue | null>(null)

function getFocusableTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  return target.closest<HTMLElement>(
    'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"]):not([aria-disabled="true"]), [contenteditable="true"]',
  )
}

function validateItems(
  items: readonly DropdownItem[],
  ancestors = new Set<readonly DropdownItem[]>(),
  ids = new Set<string>(),
) {
  if (ancestors.has(items)) throw new TypeError('Dropdown items must form an acyclic tree.')
  const nextAncestors = new Set(ancestors).add(items)
  for (const item of items) {
    if (item.id.trim().length === 0) throw new TypeError('Dropdown item ids must be non-empty.')
    if (ids.has(item.id)) throw new TypeError(`Dropdown item ids must be unique; duplicate id: ${item.id}`)
    ids.add(item.id)
    if (item.items) validateItems(item.items, nextAncestors, ids)
  }
}

function findItemsAtPath(items: readonly DropdownItem[], path: readonly string[]) {
  let currentItems = items
  let parent: DropdownItem | undefined
  for (const id of path) {
    parent = currentItems.find((item) => item.id === id)
    if (!parent || parent.disabled || !parent.items?.length) return { items: currentItems, parent: undefined }
    currentItems = parent.items
  }
  return { items: currentItems, parent }
}

function resolveValidPath(items: readonly DropdownItem[], path: readonly string[]) {
  const valid: string[] = []
  let currentItems = items
  for (const id of path) {
    const item = currentItems.find((candidate) => candidate.id === id)
    if (!item || item.disabled || !item.items?.length) break
    valid.push(item.id)
    currentItems = item.items
  }
  return valid
}

function Dropdown({
  trigger,
  items,
  onAction,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  placement = 'bottom-start',
  backLabel = DEFAULT_LABELS.back,
  typeaheadDelay,
  motion,
  className,
  onBlurCapture,
  onKeyDownCapture,
  ref,
  ...props
}: DropdownProps) {
  return (
    <FloatingTree>
      <DropdownRoot
        trigger={trigger}
        items={items}
        onAction={onAction}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        disabled={disabled}
        placement={placement}
        backLabel={backLabel}
        typeaheadDelay={typeaheadDelay}
        motion={motion}
        className={className}
        onBlurCapture={onBlurCapture}
        onKeyDownCapture={onKeyDownCapture}
        ref={ref}
        {...props}
      />
    </FloatingTree>
  )
}

function DropdownRoot({
  trigger,
  items,
  onAction,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled,
  placement,
  backLabel = DEFAULT_LABELS.back,
  typeaheadDelay,
  motion,
  className,
  onBlurCapture,
  onKeyDownCapture,
  ref,
  ...surfaceProps
}: DropdownProps) {
  const validatedItems = useMemo(() => {
    validateItems(items)
    return items
  }, [items])
  const generatedTriggerId = useId()
  const triggerProps = trigger.props as TriggerProps
  const triggerId =
    typeof triggerProps.id === 'string' && triggerProps.id.length > 0 ? triggerProps.id : generatedTriggerId
  const callerDisabled = triggerProps.disabled === true
  const callerAriaDisabled = triggerProps['aria-disabled'] === true || triggerProps['aria-disabled'] === 'true'
  const callerLoading =
    triggerProps.loading === true || triggerProps['aria-busy'] === true || triggerProps['aria-busy'] === 'true'
  const blocked = disabled || callerDisabled || callerAriaDisabled || callerLoading || validatedItems.length === 0
  const [requestedOpen, setRequestedOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen && !blocked,
    onChange: onOpenChange,
  })
  const effectiveOpen = requestedOpen && !blocked
  const wide = useMediaQuery('(min-width: 48rem)', true)
  const [touchMode, setTouchMode] = useState(false)
  const mobile = !wide || touchMode
  const [rtl, setRtl] = useState(false)
  const [openPath, setOpenPath] = useState<readonly string[]>([])
  const [previousItems, setPreviousItems] = useState(items)
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)
  const pendingPointerTypeRef = useRef<string | null>(null)
  const pendingCloseReasonRef = useRef<DropdownCloseReason | null>(null)
  const pendingOutsideTargetRef = useRef<HTMLElement | null>(null)
  const previousEffectiveOpenRef = useRef(effectiveOpen)
  const previousMobileRef = useRef(mobile)
  const triggerElementRef = useRef<HTMLButtonElement | null>(null)
  const surfaceElementsRef = useRef(new Set<HTMLDivElement>())
  const rowElementsRef = useRef(new Map<string, HTMLButtonElement>())
  const focusedItemIdRef = useRef<string | null>(null)

  const requestFocus = useCallback((request: FocusRequest) => setFocusRequest(request), [])
  const clearFocusRequest = useCallback(() => setFocusRequest(null), [])
  const setTriggerElement = useCallback((node: Element | null) => {
    const element = node instanceof HTMLButtonElement ? node : null
    triggerElementRef.current = element
    if (element) setRtl(getComputedStyle(element).direction === 'rtl')
  }, [])

  const setPointerDown = useCallback((event: PointerEvent<HTMLButtonElement>) => {
    pendingPointerTypeRef.current = event.pointerType || null
  }, [])
  const consumePointerMode = useCallback(() => {
    const pointerType = pendingPointerTypeRef.current
    pendingPointerTypeRef.current = null
    if (pointerType === 'touch' || pointerType === 'pen') setTouchMode(true)
    if (pointerType === 'mouse') setTouchMode(false)
  }, [])

  const requestOpenChange = useCallback(
    (next: boolean) => {
      if (next && blocked) return
      if (!next) setOpenPath([])
      setRequestedOpen(next)
    },
    [blocked, setRequestedOpen],
  )

  const openBranch = useCallback(
    (item: DropdownItem, depth: number, focusIndex?: number) => {
      if (item.disabled || !item.items?.length) return
      setOpenPath([...openPath.slice(0, depth), item.id])
      const focusItem =
        focusIndex == null ? undefined : item.items[Math.max(0, Math.min(focusIndex, item.items.length - 1))]
      if (focusItem) requestFocus({ kind: 'item', id: focusItem.id })
    },
    [openPath, requestFocus],
  )

  const closeBranch = useCallback(
    (id: string, depth: number) => {
      if (openPath[depth] !== id) return
      setOpenPath(openPath.slice(0, depth))
    },
    [openPath],
  )

  const closeOneLevel = useCallback(() => {
    const branchId = openPath.at(-1)
    if (!branchId) return false
    setOpenPath(openPath.slice(0, -1))
    requestFocus({ kind: 'item', id: branchId })
    return true
  }, [openPath, requestFocus])

  const activate = useCallback(
    (item: DropdownItem) => {
      if (item.disabled || item.items !== undefined) return
      onAction(item.id)
      pendingCloseReasonRef.current = 'action'
      setOpenPath([])
      setRequestedOpen(false)
    },
    [onAction, setRequestedOpen],
  )

  const recordFocusedItem = useCallback((id: string) => {
    focusedItemIdRef.current = id
  }, [])

  const hostBack = useCallback(() => {
    if (closeOneLevel()) return
    pendingCloseReasonRef.current = 'host-back'
    requestOpenChange(false)
  }, [closeOneLevel, requestOpenChange])

  const handleRootCloseRequest = useCallback(
    (reason: FloatingMenuCloseReason | undefined, event?: Event) => {
      if (reason === 'escape-key' && mobile && closeOneLevel()) return false
      if (reason === 'outside-press') pendingOutsideTargetRef.current = getFocusableTarget(event?.target ?? null)
      if (reason != null && pendingCloseReasonRef.current == null) pendingCloseReasonRef.current = reason
    },
    [closeOneLevel, mobile],
  )

  const handleBlurCapture = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      onBlurCapture?.(event)
      if (event.defaultPrevented) return
      const relatedTarget = event.relatedTarget
      if (
        relatedTarget instanceof HTMLElement &&
        ([...surfaceElementsRef.current].some((surface) => surface.contains(relatedTarget)) ||
          relatedTarget.hasAttribute('data-floating-ui-focus-guard'))
      ) {
        return
      }
      pendingOutsideTargetRef.current = getFocusableTarget(relatedTarget)
      queueMicrotask(() => {
        const activeElement = triggerElementRef.current?.ownerDocument.activeElement
        const isInsideSurface =
          activeElement instanceof HTMLElement &&
          [...surfaceElementsRef.current].some((surface) => surface.contains(activeElement))
        if (isInsideSurface) return
        if (activeElement instanceof HTMLElement && activeElement.hasAttribute('data-floating-ui-focus-guard')) return
        pendingCloseReasonRef.current ??= 'focus-out'
        setOpenPath([])
        setRequestedOpen(false)
      })
    },
    [onBlurCapture, setRequestedOpen],
  )

  const onMenuItemKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, depth: number) => {
      const reverseKey = rtl ? 'ArrowRight' : 'ArrowLeft'
      const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight'
      if (event.key === reverseKey && (depth > 0 || (mobile && openPath.length > 0))) {
        event.preventDefault()
        closeOneLevel()
        return true
      }
      if (event.key === forwardKey && !mobile) {
        return false
      }
      return false
    },
    [closeOneLevel, mobile, openPath.length, rtl],
  )

  const handleMenuKeyDownCapture = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDownCapture?.(event)
      if (event.defaultPrevented || event.key !== 'Tab') return
      pendingCloseReasonRef.current = 'focus-out'
      requestOpenChange(false)
    },
    [onKeyDownCapture, requestOpenChange],
  )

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
        requestAnimationFrame(() => {
          if (focusRequest?.kind !== 'root') triggerElementRef.current?.focus({ preventScroll: true })
        })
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
            activeElement instanceof HTMLElement &&
            [...surfaceElementsRef.current].some((surface) => surface.contains(activeElement))
          if (
            activeElement === documentElement?.body ||
            activeElement === documentElement?.documentElement ||
            stayedInMenu ||
            (reason === 'outside-press' && outsideTarget === null)
          ) {
            if (outsideTarget?.isConnected && !outsideTarget.matches(':disabled,[aria-disabled="true"]')) {
              outsideTarget.focus({ preventScroll: true })
              if (documentElement?.activeElement === outsideTarget) return
            }
            if (reason !== 'focus-out') triggerElement?.focus({ preventScroll: true })
          }
        })
      }
    }
  }, [blocked, effectiveOpen, focusRequest, requestedOpen, setRequestedOpen])

  const validPath = useMemo(() => resolveValidPath(items, openPath), [items, openPath])
  if (previousItems !== items) {
    setPreviousItems(items)
    if (validPath.length !== openPath.length) {
      setOpenPath(validPath)
      const focusTarget = validPath.at(-1)
      requestFocus(focusTarget ? { kind: 'item', id: focusTarget } : { kind: 'root' })
    }
  }

  useLayoutEffect(() => {
    if (focusRequest?.kind !== 'root') return
    const target = triggerElementRef.current
    if (!target?.isConnected) return
    const frame = requestAnimationFrame(() => {
      if (!target.isConnected) return
      target.focus({ preventScroll: true })
      setFocusRequest(null)
    })
    return () => cancelAnimationFrame(frame)
  }, [focusRequest])

  useLayoutEffect(() => {
    if (previousMobileRef.current === mobile) return
    previousMobileRef.current = mobile
    if (!effectiveOpen) return
    const focusedId = focusedItemIdRef.current
    const target = focusedId ? rowElementsRef.current.get(focusedId) : undefined
    if (target?.isConnected) target.focus({ preventScroll: true })
  }, [effectiveOpen, mobile])

  const context = useMemo<DropdownContextValue>(
    () => ({
      effectiveOpen,
      openPath,
      focusRequest,
      mobile,
      rtl,
      backLabel,
      motion,
      typeaheadDelay: normalizeTimingMs(typeaheadDelay, DEFAULT_TIMING.typeahead.dropdown),
      setPointerDown,
      consumePointerMode,
      openBranch,
      closeBranch,
      closeOneLevel,
      activate,
      recordFocusedItem,
      requestFocus,
      clearFocusRequest,
      setTouchMode,
      surfaceElementsRef,
      rowElementsRef,
      handleBlurCapture,
      hostBack,
      handleRootCloseRequest,
      requestOpenChange,
      onMenuItemKeyDown,
      handleKeyDownCapture: handleMenuKeyDownCapture,
    }),
    [
      activate,
      backLabel,
      clearFocusRequest,
      closeBranch,
      closeOneLevel,
      consumePointerMode,
      effectiveOpen,
      focusRequest,
      handleMenuKeyDownCapture,
      handleBlurCapture,
      handleRootCloseRequest,
      hostBack,
      mobile,
      motion,
      onMenuItemKeyDown,
      openBranch,
      openPath,
      recordFocusedItem,
      requestFocus,
      requestOpenChange,
      rtl,
      setPointerDown,
      typeaheadDelay,
    ],
  )

  const handleTriggerPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.defaultPrevented) setPointerDown(event)
  }
  const handleTriggerClick = (event: DropdownClickEvent) => {
    if (!event.defaultPrevented) consumePointerMode()
  }

  return (
    <DropdownContext.Provider value={context}>
      <DropdownLevel
        root
        trigger={trigger}
        items={validatedItems}
        depth={0}
        onTriggerReferenceChange={setTriggerElement}
        referenceOverrides={{
          id: triggerId,
          disabled: disabled || callerDisabled,
          onPointerDown: handleTriggerPointerDown,
          onClick: handleTriggerClick,
        }}
        placement={placement}
        surfaceClassName={className}
        rootProps={surfaceProps}
        rootRef={ref}
        onRootBlurCapture={handleBlurCapture}
      />
    </DropdownContext.Provider>
  )
}

function DropdownLevel({
  trigger,
  items,
  depth,
  branchItem,
  root = false,
  placement = 'right-start',
  rootProps,
  rootRef,
  onTriggerReferenceChange,
  referenceOverrides,
  surfaceClassName,
  rowRef,
  onRowClick,
  onRootBlurCapture,
  ...injectedRowProps
}: DropdownLevelProps) {
  const context = useContext(DropdownContext)
  if (!context) throw new Error('Dropdown menu levels must be rendered inside Dropdown.')
  const generatedTriggerId = useId()
  const nodeId = useFloatingNodeId()
  const [activeEntry, setActiveEntry] = useState<MenuEntry | null>(null)
  const itemElementsRef = useRef<Array<HTMLElement | null>>([])
  const itemLabelsRef = useRef<Array<string | null>>([])
  const surfaceElementRef = useRef<HTMLDivElement | null>(null)
  const isOpen = root ? undefined : context.openPath[depth - 1] === branchItem?.id
  const rootPath = context.openPath
  const current = useMemo(
    () => (root && context.mobile ? findItemsAtPath(items, rootPath) : { items, parent: branchItem }),
    [branchItem, context.mobile, items, root, rootPath],
  )
  const menuItems = current.items
  const mobileBack = root && context.mobile && rootPath.length > 0 && current.parent != null
  const rowDepth = root && context.mobile ? rootPath.length : depth
  const entries = useMemo<MenuEntry[]>(
    () => [
      ...(mobileBack && current.parent
        ? [
            {
              kind: 'back' as const,
              key: `back:${current.parent.id}`,
              label: `${context.backLabel} (${current.parent.label})`,
            },
          ]
        : []),
      ...menuItems.map((item) => ({ kind: 'item' as const, item })),
    ],
    [context.backLabel, current.parent, menuItems, mobileBack],
  )
  const activeIndex = activeEntry
    ? entries.findIndex((entry) =>
        entry.kind === 'back'
          ? activeEntry.kind === 'back' && entry.key === activeEntry.key
          : activeEntry.kind === 'item' && entry.item.id === activeEntry.item.id,
      )
    : null

  useLayoutEffect(() => {
    itemElementsRef.current.length = entries.length
    itemLabelsRef.current = entries.map((entry) => (entry.kind === 'back' ? entry.label : entry.item.label))
  }, [entries])

  const setRowElement = (index: number, id: string) => (element: HTMLButtonElement | null) => {
    const previous = itemElementsRef.current[index]
    itemElementsRef.current[index] = element
    if (element) {
      context.rowElementsRef.current.set(id, element)
      if (context.focusRequest?.kind === 'item' && context.focusRequest.id === id && element.isConnected) {
        element.focus({ preventScroll: true })
        context.clearFocusRequest()
      }
    } else if (context.rowElementsRef.current.get(id) === previous) context.rowElementsRef.current.delete(id)
  }
  const setBackElement = (index: number, id: string) => (element: HTMLButtonElement | null) => {
    const previous = itemElementsRef.current[index]
    itemElementsRef.current[index] = element
    if (element) context.rowElementsRef.current.set(id, element)
    else if (context.rowElementsRef.current.get(id) === previous) context.rowElementsRef.current.delete(id)
  }
  const setActiveIndex = (index: number | null) => {
    setActiveEntry(index == null ? null : (entries[index] ?? null))
  }
  const menu = {
    elementsRef: itemElementsRef,
    labelsRef: itemLabelsRef,
    activeIndex,
    onNavigate: setActiveIndex,
    onCloseRequest: (reason: FloatingMenuCloseReason | undefined) => {
      if (reason === 'escape-key' && context.closeOneLevel()) return false
      return undefined
    },
    ...(root
      ? {
          onHostBack: context.hostBack,
          onCloseRequest: context.handleRootCloseRequest,
          registerHostBack: true,
          triggerRole: 'button' as const,
        }
      : {
          registerHostBack: false,
          focusItemOnOpen: false,
          typeaheadDelay: context.typeaheadDelay,
          triggerRole: 'menuitem' as const,
        }),
    ...(root ? { typeaheadDelay: context.typeaheadDelay } : {}),
  }

  const setSurfaceElement = (element: HTMLDivElement | null) => {
    const previous = surfaceElementRef.current
    if (previous && previous !== element) context.surfaceElementsRef.current.delete(previous)
    surfaceElementRef.current = element
    if (element) context.surfaceElementsRef.current.add(element)
  }
  const surfaceRef = useMergeRefs([rootRef, setSurfaceElement])

  const rootOpenChange = root ? context.requestOpenChange : undefined
  const rootMenuLabel = mobileBack && current.parent ? current.parent.label : undefined
  const branchTriggerProps = branchItem
    ? {
        id: generatedTriggerId,
        role: 'menuitem' as const,
        'aria-disabled': branchItem.disabled || undefined,
        'aria-haspopup': 'menu' as const,
        'aria-expanded': context.mobile ? false : isOpen === true,
        tabIndex: injectedRowProps.tabIndex,
      }
    : {}
  const branchClick = (event: Parameters<NonNullable<ComponentProps<'button'>['onClick']>>[0]) => {
    injectedRowProps.onClick?.(event)
    if (event.defaultPrevented || !branchItem) return
    const triggerClick = (trigger.props as ComponentProps<'button'>).onClick
    if (triggerClick) triggerClick(event)
    else {
      context.consumePointerMode()
      if (branchItem.disabled || !branchItem.items?.length) return
      context.openBranch(branchItem, depth - 1, 0)
    }
  }
  const branchKeyDown = (event: Parameters<NonNullable<ComponentProps<'button'>['onKeyDown']>>[0]) => {
    injectedRowProps.onKeyDown?.(event)
    if (event.defaultPrevented || !branchItem) return
    const triggerKeyDown = (trigger.props as ComponentProps<'button'>).onKeyDown
    triggerKeyDown?.(event)
    if (event.defaultPrevented) return
    const reverseKey = context.rtl ? 'ArrowRight' : 'ArrowLeft'
    const forwardKey = context.rtl ? 'ArrowLeft' : 'ArrowRight'
    if (event.key === reverseKey && (depth > 1 || (context.mobile && context.openPath.length > 0))) {
      event.preventDefault()
      context.closeOneLevel()
      return
    }
    if (!branchItem.disabled && branchItem.items?.length) {
      if (event.key === forwardKey) {
        event.preventDefault()
        context.openBranch(branchItem, depth - 1, 0)
      }
    }
  }
  const branchFocus = (event: Parameters<NonNullable<ComponentProps<'button'>['onFocus']>>[0]) => {
    injectedRowProps.onFocus?.(event)
    const triggerFocus = (trigger.props as ComponentProps<'button'>).onFocus
    triggerFocus?.(event)
    if (branchItem) context.recordFocusedItem(branchItem.id)
  }
  const branchPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    injectedRowProps.onPointerDown?.(event)
    const triggerPointerDown = (trigger.props as ComponentProps<'button'>).onPointerDown
    triggerPointerDown?.(event)
    if (!event.defaultPrevented) context.setPointerDown(event)
  }
  const branchRef = useMergeRefs([
    (trigger as ReactElement<ComponentProps<'button'>>).props.ref as Ref<HTMLButtonElement> | undefined,
    injectedRowProps.ref,
    rowRef,
  ])
  const branchTrigger = branchItem
    ? cloneElement(trigger as ReactElement<ComponentProps<'button'>>, {
        ...injectedRowProps,
        ...branchTriggerProps,
        ref: branchRef,
        onClick: branchClick,
        onKeyDown: branchKeyDown,
        onFocus: branchFocus,
        onPointerDown: branchPointerDown,
      })
    : trigger

  if (!root && context.mobile) {
    return branchTrigger
  }

  const surface = (
    <FloatingSurface
      {...(root ? rootProps : undefined)}
      ref={surfaceRef}
      onReferenceChange={root ? onTriggerReferenceChange : undefined}
      mode={root ? 'click' : 'submenu'}
      role="menu"
      nodeId={nodeId ?? undefined}
      slot="dropdown"
      trigger={branchTrigger}
      referenceOverrides={root ? referenceOverrides : undefined}
      open={root ? context.effectiveOpen : isOpen}
      onOpenChange={
        root
          ? rootOpenChange
          : (next) => {
              if (!branchItem) return
              if (next) context.openBranch(branchItem, depth - 1)
              else context.closeBranch(branchItem.id, depth - 1)
            }
      }
      placement={root ? placement : context.rtl ? 'left-start' : 'right-start'}
      motion={context.motion}
      surfaceClassName={dropdownVariants({ className: root ? surfaceClassName : undefined })}
      matchTriggerWidth={root}
      constrainWidth={!root}
      manageFocus={false}
      menu={menu}
      aria-label={root ? rootMenuLabel : undefined}
      {...(mobileBack ? { 'aria-labelledby': undefined } : {})}
      onKeyDownCapture={root ? context.handleKeyDownCapture : undefined}
      onBlurCapture={root ? onRootBlurCapture : context.handleBlurCapture}
    >
      {entries.map((entry, index) => {
        if (entry.kind === 'back') {
          const parentId = current.parent?.id ?? ''
          return (
            <button
              key={entry.key}
              ref={setBackElement(index, parentId)}
              type="button"
              role="menuitem"
              aria-label={entry.label}
              data-slot="dropdown-back"
              tabIndex={activeIndex === index ? 0 : -1}
              className={dropdownItemVariants({})}
              onKeyDown={(event) => context.onMenuItemKeyDown(event, rowDepth)}
              onFocus={() => {
                setActiveEntry(entry)
                context.recordFocusedItem(parentId)
              }}
              onClick={() => context.closeOneLevel()}
            >
              <span data-slot="dropdown-item-label" className="min-w-0 flex-1 break-words whitespace-normal">
                {context.backLabel}
              </span>
            </button>
          )
        }

        const item = entry.item
        const itemDisabled = item.disabled === true || (item.items !== undefined && item.items.length === 0)
        const rowIndex = index
        const rowId = item.id
        const rowRefForItem = setRowElement(rowIndex, rowId)
        const handleItemFocus = () => {
          setActiveEntry(entry)
          context.recordFocusedItem(item.id)
        }
        const handleItemKeyDown = (event: Parameters<NonNullable<ComponentProps<'button'>['onKeyDown']>>[0]) => {
          if (context.onMenuItemKeyDown(event, rowDepth)) return
          const reverseKey = context.rtl ? 'ArrowRight' : 'ArrowLeft'
          if (event.key === reverseKey && context.mobile && context.openPath.length > 0) {
            event.preventDefault()
            context.closeOneLevel()
          }
        }
        const pointerDown = (event: PointerEvent<HTMLButtonElement>) => context.setPointerDown(event)
        const activateItem = (event: Parameters<NonNullable<ComponentProps<'button'>['onClick']>>[0]) => {
          context.consumePointerMode()
          if (item.items?.length && !item.disabled) context.openBranch(item, rowDepth, 0)
          else context.activate(item)
          onRowClick?.(event)
        }
        const itemContent = (
          <>
            {item.icon ? (
              <span
                data-slot="dropdown-item-icon"
                aria-hidden="true"
                className="flex size-icon-md shrink-0 items-center justify-center"
              >
                {item.icon}
              </span>
            ) : null}
            <span data-slot="dropdown-item-label" className="min-w-0 flex-1 break-words whitespace-normal">
              {item.label}
            </span>
            {item.items?.length ? (
              <span
                data-slot="dropdown-item-chevron"
                aria-hidden="true"
                className="size-1.5 shrink-0 rotate-45 border-e border-t border-current rtl:-scale-x-100"
              />
            ) : null}
          </>
        )
        const button = (
          <button
            ref={rowRefForItem}
            type="button"
            role="menuitem"
            aria-disabled={itemDisabled || undefined}
            aria-haspopup={item.items?.length && !context.mobile ? 'menu' : item.items?.length ? 'menu' : undefined}
            aria-expanded={item.items?.length && context.mobile ? false : undefined}
            data-slot="dropdown-item"
            data-disabled={itemDisabled ? '' : undefined}
            tabIndex={activeIndex === index ? 0 : -1}
            className={dropdownItemVariants({ disabled: itemDisabled })}
            onPointerDown={pointerDown}
            onFocus={handleItemFocus}
            onKeyDown={handleItemKeyDown}
            onClick={activateItem}
          >
            {itemContent}
          </button>
        )

        if (item.items?.length && !item.disabled && !context.mobile) {
          return (
            <DropdownLevel
              key={item.id}
              trigger={button}
              items={item.items}
              depth={rowDepth + 1}
              branchItem={item}
              rowRef={rowRefForItem}
              onRowClick={onRowClick}
              onFocus={handleItemFocus}
            />
          )
        }
        return cloneElement(button, { key: item.id })
      })}
    </FloatingSurface>
  )

  return <FloatingNode id={nodeId}>{surface}</FloatingNode>
}

export { Dropdown, dropdownVariants }
export type { DropdownItem, DropdownProps }
