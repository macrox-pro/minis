import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, CSSProperties, FocusEvent, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS } from '../../lib/labels'
import {
  getSnackbarCoordinator,
  normalizeDuration,
  resolveSnackbarMotion,
  SNACKBAR_DEFAULT_DURATION,
} from '../../lib/snackbar-coordinator'
import type { SnackbarEntry } from '../../lib/snackbar-coordinator'
import { MinisPortal, usePortalTarget } from '../../primitives/portal'
import { CloseIcon } from './icons'
import { IconButton } from './icon-button'

const SNACKBAR_VISIBLE = 3

const snackbarVariants = tv({
  base: 'fixed inset-x-space-4 bottom-space-4 z-50 mb-safe-bottom',
})

const snackbarRecipe = defineVariants({
  slots: {
    card: 'minis-motion-snackbar rounded-surface bg-foreground px-space-4 py-space-2 text-background shadow-overlay',
    body: 'flex min-h-control-md w-full items-center gap-space-2',
    before: 'shrink-0 [&_svg]:size-icon-md',
    content: 'min-w-0 flex-1',
    close: 'shrink-0 text-current hover:bg-background/10',
  },
})

const snackbarSlotVariants = tv(snackbarRecipe)

type SnackbarMotion = {
  enter?: number
  exit?: number
  restack?: number
}

const EMPTY_SNAPSHOT: readonly SnackbarEntry[] = []
const subscribeNothing = () => () => undefined
const getEmptySnapshot = () => EMPTY_SNAPSHOT

const SnackbarManagedContext = createContext<SnackbarEntry | null | undefined>(undefined)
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
  /** Accessible name for the close button. */
  closeLabel?: string
  /** Per-surface enter, exit and restack durations in milliseconds; `0` disables a motion. */
  motion?: SnackbarMotion
}

/** The transient status toast; the close control is an icon button named Close. */
function Snackbar({
  open,
  defaultOpen = false,
  onOpenChange,
  duration = SNACKBAR_DEFAULT_DURATION,
  before,
  action,
  closeLabel,
  motion,
  className,
  children,
  style,
  ref,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: SnackbarProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const slots = snackbarSlotVariants()
  const id = useId()
  const portalTarget = usePortalTarget()
  const targetCoordinator = portalTarget ? getSnackbarCoordinator(portalTarget) : null
  const managedEntry = useContext(SnackbarManagedContext)
  const isManaged = managedEntry !== undefined
  const ownerRef = useRef<object>({})
  const entryRef = useRef<SnackbarEntry | null>(null)
  const [standaloneEntry, setStandaloneEntry] = useState<SnackbarEntry | null>(null)
  const nodeRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const mergedRef = useMergeRefs([nodeRef, ref])
  const entry = isManaged ? managedEntry : standaloneEntry
  const normalizedDuration = normalizeDuration(duration, SNACKBAR_DEFAULT_DURATION)
  const resolvedMotion = useMemo(() => resolveSnackbarMotion(motion), [motion])

  const subscribe = useMemo(
    () => (targetCoordinator ? targetCoordinator.subscribe : subscribeNothing),
    [targetCoordinator],
  )
  const getSnapshot = useMemo(
    () => (targetCoordinator ? targetCoordinator.getSnapshot : getEmptySnapshot),
    [targetCoordinator],
  )
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getEmptySnapshot)
  const index = entry ? snapshot.indexOf(entry) : -1
  const front = index === 0
  const frontEntry = snapshot[0]
  const frontHeight = frontEntry?.node?.offsetHeight ?? 0

  const requestCloseStandalone = useCallback(() => {
    setIsOpen(false)
  }, [setIsOpen])

  // Standalone registration and portal-target migration. Managed records are
  // registered by SnackbarProvider at add time so ticket order follows calls.
  useLayoutEffect(() => {
    if (isManaged) return
    const coordinator = portalTarget ? getSnackbarCoordinator(portalTarget) : null
    const current = entryRef.current
    const valid = coordinator !== null && current !== null && !current.released && current.coordinator === coordinator
    if (isOpen && coordinator && !valid) {
      if (current && !current.released) current.coordinator?.removeEntries([current])
      let next: SnackbarEntry | null = null
      next = coordinator.register({
        id: `standalone-${id}`,
        owner: ownerRef.current,
        duration: normalizedDuration,
        motion: resolvedMotion,
        requestClose: requestCloseStandalone,
        onReleased: () => {
          if (entryRef.current === next) entryRef.current = null
          setStandaloneEntry((value) => (value === next ? null : value))
        },
      })
      entryRef.current = next
      setStandaloneEntry(next)
      return
    }
    if (current && !current.released && current.coordinator !== coordinator) {
      current.coordinator?.removeEntries([current])
      entryRef.current = null
      setStandaloneEntry((value) => (value === current ? null : value))
    }
  }, [id, isManaged, isOpen, portalTarget, normalizedDuration, requestCloseStandalone, resolvedMotion])

  useLayoutEffect(() => {
    if (isManaged) return undefined
    return () => {
      const current = entryRef.current
      entryRef.current = null
      if (current && !current.released) current.coordinator?.removeEntries([current])
    }
  }, [isManaged])

  // Commit the current open state, duration and motion, then start the owned
  // card exit barrier only after closed styles have been committed.
  useLayoutEffect(() => {
    if (!entry) return
    const coordinator = entry.coordinator
    if (!coordinator || entry.released) return
    coordinator.setNode(entry, nodeRef.current)
    coordinator.syncEntry(entry, isOpen, normalizedDuration, resolvedMotion)
    if (!isOpen) coordinator.startExit(entry, cardRef.current)
  }, [entry, isOpen, normalizedDuration, resolvedMotion])

  const frontOpen = front && isOpen
  useLayoutEffect(() => {
    const node = nodeRef.current
    if (!frontOpen || !entry || entry.released || !node || typeof ResizeObserver === 'undefined') return undefined
    let lastHeight = node.offsetHeight
    const observer = new ResizeObserver(() => {
      const nextHeight = node.offsetHeight
      if (nextHeight === lastHeight) return
      lastHeight = nextHeight
      entry.coordinator?.notifyResize()
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [entry, frontOpen])

  if (!entry || index < 0) return null
  const activeEntry = entry

  const coordinator = activeEntry.coordinator
  const state = isOpen ? 'open' : 'closed'
  const motionStyle: Record<string, string> = {}
  if (resolvedMotion.enter !== undefined) motionStyle['--minis-snackbar-in-duration'] = `${resolvedMotion.enter}ms`
  if (resolvedMotion.exit !== undefined) motionStyle['--minis-snackbar-out-duration'] = `${resolvedMotion.exit}ms`
  if (resolvedMotion.restack !== undefined)
    motionStyle['--minis-snackbar-restack-duration'] = `${resolvedMotion.restack}ms`
  const stackStyle = {
    '--snackbar-index': String(index),
    '--snackbar-front-height': frontHeight > 0 ? `${frontHeight}px` : undefined,
    zIndex: 50 - index,
    ...style,
    ...motionStyle,
  } as CSSProperties

  function handleMouseEnter(event: MouseEvent<HTMLDivElement>) {
    onMouseEnter?.(event)
    coordinator?.setHovered(activeEntry, true)
  }

  function handleMouseLeave(event: MouseEvent<HTMLDivElement>) {
    onMouseLeave?.(event)
    coordinator?.setHovered(activeEntry, false)
  }

  function handleFocus(event: FocusEvent<HTMLDivElement>) {
    onFocus?.(event)
    if (!coordinator) return
    const related = event.relatedTarget
    const previous =
      related instanceof HTMLElement && related !== document.body && !event.currentTarget.contains(related)
        ? related
        : null
    coordinator.setFocusWithin(activeEntry, true, previous)
    if (frontOpen) coordinator.sealFront(activeEntry)
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    onBlur?.(event)
    if (!coordinator) return
    const next = event.relatedTarget
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
      coordinator.setFocusWithin(activeEntry, false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (!frontOpen || event.defaultPrevented || event.key !== 'Escape') return
    event.stopPropagation()
    coordinator?.requestClose(activeEntry)
  }

  function handleClose() {
    if (!frontOpen) return
    if (coordinator) coordinator.requestClose(activeEntry)
    else setIsOpen(false)
  }

  return (
    <MinisPortal>
      <div
        role="status"
        aria-atomic={true}
        data-slot="snackbar"
        data-state={state}
        data-front={front ? 'true' : 'false'}
        data-visible={index < SNACKBAR_VISIBLE ? 'true' : 'false'}
        data-stack-index={index}
        aria-hidden={frontOpen ? undefined : true}
        inert={frontOpen ? undefined : true}
        ref={mergedRef}
        className={snackbarVariants({ className })}
        style={stackStyle}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        {...props}
      >
        <div data-slot="snackbar-card" data-state={state} ref={cardRef} className={slots.card()}>
          <div data-slot="snackbar-body" data-state={state} className={slots.body()}>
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
              variant="ghost"
              aria-label={closeLabel ?? DEFAULT_LABELS.close}
              data-slot="snackbar-close"
              className={slots.close()}
              onClick={handleClose}
            >
              <CloseIcon />
            </IconButton>
          </div>
        </div>
      </div>
    </MinisPortal>
  )
}

export { Snackbar, snackbarVariants, SnackbarManagedContext }
export type { SnackbarProps }
