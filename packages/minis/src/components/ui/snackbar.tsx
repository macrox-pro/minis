import { useMergeRefs } from '@floating-ui/react'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { usePresence } from '../../lib/presence'
import { MinisPortal, usePortalContainer } from '../../primitives/portal'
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
  root: Element
  order: number
  node: HTMLElement | null
}

type SnackbarStackState = {
  index: number
  front: boolean
  visible: boolean
  frontHeight: number
}

const stackListeners = new Set<() => void>()
let stackEntries: SnackbarStackEntry[] = []
let stackOrder = 0
let stackVersion = 0

function emitSnackbarStack() {
  stackVersion += 1
  for (const listener of stackListeners) listener()
}

function subscribeSnackbarStack(listener: () => void) {
  stackListeners.add(listener)
  return () => {
    stackListeners.delete(listener)
  }
}

function getSnackbarStackVersion() {
  return stackVersion
}

function snackbarPortalRoot(container: HTMLElement | null) {
  if (container) return container
  if (typeof document === 'undefined') return null
  return document.body
}

function snackbarsOnRoot(root: Element) {
  return stackEntries.filter((entry) => entry.root === root).toSorted((left, right) => right.order - left.order)
}

function sameStack(left: SnackbarStackState | null, right: SnackbarStackState) {
  return (
    left != null &&
    left.index === right.index &&
    left.front === right.front &&
    left.visible === right.visible &&
    left.frontHeight === right.frontHeight
  )
}

function readSnackbarStack(id: string, root: Element | null): SnackbarStackState {
  if (!root) return { index: 0, front: true, visible: true, frontHeight: 0 }
  const ordered = snackbarsOnRoot(root)
  const index = ordered.findIndex((entry) => entry.id === id)
  if (index < 0) return { index: 0, front: true, visible: true, frontHeight: 0 }
  const frontNode = ordered[0]?.node
  const frontHeight = frontNode ? frontNode.offsetHeight : 0
  return {
    index,
    front: index === 0,
    visible: index < VISIBLE_SNACKBARS,
    frontHeight,
  }
}

function registerSnackbar(id: string, root: Element, node: HTMLElement | null) {
  const existing = stackEntries.find((entry) => entry.id === id)
  if (existing) {
    if (existing.root === root && existing.node === node) return
    stackEntries = stackEntries.map((entry) => (entry.id === id ? { ...entry, root, node } : entry))
    emitSnackbarStack()
    return
  }
  stackEntries = [...stackEntries, { id, root, order: ++stackOrder, node }]
  emitSnackbarStack()
}

function setSnackbarNode(id: string, node: HTMLElement | null) {
  const current = stackEntries.find((entry) => entry.id === id)
  if (!current || current.node === node) return
  stackEntries = stackEntries.map((entry) => (entry.id === id ? { ...entry, node } : entry))
  emitSnackbarStack()
}

function unregisterSnackbar(id: string) {
  const current = stackEntries.find((entry) => entry.id === id)
  if (!current) return
  stackEntries = stackEntries.filter((entry) => entry.id !== id)
  emitSnackbarStack()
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
}

/** The transient status toast; the close control is an icon button named Close. */
function Snackbar({
  open,
  defaultOpen = false,
  onOpenChange,
  duration = 4000,
  before,
  action,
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
  const portalRoot = snackbarPortalRoot(usePortalContainer())
  useSyncExternalStore(subscribeSnackbarStack, getSnackbarStackVersion, getSnackbarStackVersion)
  const liveStack = readSnackbarStack(id, portalRoot)
  // The stack position while the card animates out: adjusted during render at
  // the last open state, so the exit keeps its place in the peek stack and the
  // snapshot dies with the instance.
  const [exitStack, setExitStack] = useState<SnackbarStackState | null>(null)
  if (isOpen && !sameStack(exitStack, liveStack)) setExitStack(liveStack)
  const stack = isOpen ? liveStack : (exitStack ?? liveStack)

  useEffect(() => {
    if (!isOpen || duration <= 0) return
    const timer = window.setTimeout(() => setIsOpen(false), duration)
    return () => window.clearTimeout(timer)
  }, [duration, isOpen, setIsOpen])

  useLayoutEffect(() => {
    if (!mounted || !portalRoot) return
    if (isOpen) {
      registerSnackbar(id, portalRoot, nodeRef.current)
    } else unregisterSnackbar(id)
    return () => unregisterSnackbar(id)
  }, [id, isOpen, mounted, portalRoot])

  useLayoutEffect(() => {
    if (!isOpen) return
    setSnackbarNode(id, nodeRef.current)
  })

  useLayoutEffect(() => {
    if (!isOpen || !stack.front) return
    const node = nodeRef.current
    if (!node || typeof ResizeObserver === 'undefined') return
    let lastHeight = node.offsetHeight
    const observer = new ResizeObserver(() => {
      const nextHeight = node.offsetHeight
      if (nextHeight === lastHeight) return
      lastHeight = nextHeight
      emitSnackbarStack()
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [isOpen, stack.front])

  if (!mounted) return null

  const stackStyle = {
    '--snackbar-index': String(stack.index),
    '--snackbar-front-height': stack.frontHeight > 0 ? `${stack.frontHeight}px` : undefined,
    zIndex: 50 - stack.index,
    ...style,
  } as CSSProperties

  return (
    <MinisPortal>
      <div
        role="status"
        data-slot="snackbar"
        data-state={state}
        data-front={stack.front ? 'true' : 'false'}
        data-visible={stack.visible ? 'true' : 'false'}
        data-stack-index={stack.index}
        aria-hidden={stack.front ? undefined : true}
        inert={stack.front ? undefined : true}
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
            aria-label="Close"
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
