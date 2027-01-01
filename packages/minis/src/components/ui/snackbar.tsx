import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { DEFAULT_LABELS } from '../../lib/labels'
import { usePresence } from '../../lib/presence'
import { MinisPortal, usePortalTarget } from '../../primitives/portal'
import { CloseIcon } from './icons'
import { IconButton } from './icon-button'

const VISIBLE_SNACKBARS = 3

const snackbarVariants = tv({
  base: 'fixed inset-x-space-4 bottom-space-4 z-50 mb-safe-bottom rounded-surface bg-foreground px-space-4 py-space-2 text-background shadow-overlay',
})

const snackbarRecipe = defineVariants({
  slots: {
    body: 'minis-motion-snackbar flex min-h-control-md w-full items-center gap-space-2',
    before: 'shrink-0 [&_svg]:size-icon-md',
    content: 'min-w-0 flex-1',
    close: 'shrink-0 bg-transparent text-current hover:bg-background/10',
  },
})

const snackbarSlotVariants = tv(snackbarRecipe)

type SnackbarStackEntry = {
  id: string
  node: HTMLElement
}

// Each portal has its own immutable snapshot, newest first. A change in one
// portal leaves the other snapshots stable for useSyncExternalStore.
const stacks = new WeakMap<Element, readonly SnackbarStackEntry[]>()
const stackListeners = new Set<() => void>()

function subscribeSnackbarStack(listener: () => void) {
  stackListeners.add(listener)
  return () => {
    stackListeners.delete(listener)
  }
}

function publishStack(root: Element, entries: SnackbarStackEntry[]) {
  if (entries.length) stacks.set(root, entries)
  else stacks.delete(root)
  for (const listener of stackListeners) listener()
}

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
}

/** The transient status toast; the close control is an icon button named Close. */
function Snackbar({
  open,
  defaultOpen = false,
  onOpenChange,
  duration = 4000,
  before,
  action,
  closeLabel,
  className,
  children,
  style,
  ref,
  ...props
}: SnackbarProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const { mounted, state } = usePresence(isOpen)
  const slots = snackbarSlotVariants()
  const id = useId()
  const nodeRef = useRef<HTMLDivElement | null>(null)
  const mergedRef = useMergeRefs([nodeRef, ref])
  const portalRoot = usePortalTarget()
  const entries = useSyncExternalStore(
    subscribeSnackbarStack,
    () => (isOpen && portalRoot ? stacks.get(portalRoot) : undefined),
    () => undefined,
  )
  const index = Math.max(0, entries?.findIndex((entry) => entry.id === id) ?? 0)
  const frontHeight = entries?.[0]?.node.offsetHeight ?? 0
  // Preserve the last open position during the exit animation.
  const [position, setPosition] = useState({ index, frontHeight })
  if (isOpen && (position.index !== index || position.frontHeight !== frontHeight)) {
    setPosition({ index, frontHeight })
  }
  const front = position.index === 0

  useEffect(() => {
    if (!isOpen || duration <= 0) return
    const timer = window.setTimeout(() => setIsOpen(false), duration)
    return () => window.clearTimeout(timer)
  }, [duration, isOpen, setIsOpen])

  useLayoutEffect(() => {
    const node = nodeRef.current
    if (!isOpen || !portalRoot || !node) return
    const entry = { id, node }
    publishStack(portalRoot, [entry, ...(stacks.get(portalRoot) ?? [])])
    return () => {
      const current = stacks.get(portalRoot)
      if (current)
        publishStack(
          portalRoot,
          current.filter((item) => item !== entry),
        )
    }
  }, [id, isOpen, portalRoot])

  useLayoutEffect(() => {
    const node = nodeRef.current
    if (!isOpen || !front || !portalRoot || !node || typeof ResizeObserver === 'undefined') return
    let lastHeight = node.offsetHeight
    const observer = new ResizeObserver(() => {
      const nextHeight = node.offsetHeight
      if (nextHeight === lastHeight) return
      lastHeight = nextHeight
      const current = stacks.get(portalRoot)
      if (current?.[0]?.node === node) publishStack(portalRoot, [...current])
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [isOpen, front, portalRoot])

  if (!mounted) return null

  const stackStyle = {
    '--snackbar-index': String(position.index),
    '--snackbar-front-height': position.frontHeight > 0 ? `${position.frontHeight}px` : undefined,
    zIndex: 50 - position.index,
    ...style,
  } as CSSProperties

  return (
    <MinisPortal>
      <div
        role="status"
        data-slot="snackbar"
        data-state={state}
        data-front={front ? 'true' : 'false'}
        data-visible={position.index < VISIBLE_SNACKBARS ? 'true' : 'false'}
        data-stack-index={position.index}
        aria-hidden={front ? undefined : true}
        inert={front ? undefined : true}
        ref={mergedRef}
        className={snackbarVariants({ className })}
        style={stackStyle}
        {...props}
      >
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
            aria-label={closeLabel ?? DEFAULT_LABELS.close}
            data-slot="snackbar-close"
            className={slots.close()}
            onClick={() => setIsOpen(false)}
          >
            <CloseIcon />
          </IconButton>
        </div>
      </div>
    </MinisPortal>
  )
}

export { Snackbar, snackbarVariants }
export type { SnackbarProps }
