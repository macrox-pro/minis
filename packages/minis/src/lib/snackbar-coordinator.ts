import { awaitOwnedExit } from './exit-animation'
import { DEFAULT_TIMING } from './timing'

const SNACKBAR_VISIBLE = 3
const SNACKBAR_DEFAULT_DURATION = DEFAULT_TIMING.snackbar.duration

type SnackbarMotion = {
  enter?: number
  exit?: number
  restack?: number
}

type ResolvedSnackbarMotion = {
  enter?: number
  exit?: number
  restack?: number
}

type SnackbarEntrySpec = {
  id: string
  owner: object
  duration: number
  motion: ResolvedSnackbarMotion
  requestClose: () => void
  onReleased?: () => void
}

type SnackbarEntry = {
  key: symbol
  id: string
  owner: object
  ticket: number
  duration: number
  motion: ResolvedSnackbarMotion
  open: boolean
  admitted: boolean
  pending: boolean
  retiring: boolean
  exitSettled: boolean
  exitGeneration: number
  exitStarted: boolean
  released: boolean
  node: HTMLElement | null
  hovered: boolean
  focusWithin: boolean
  focusReturn: HTMLElement | null
  closeRequested: boolean
  remaining: number
  timerStartedAt: number | null
  requestClose: () => void
  onReleased?: () => void
  coordinator: SnackbarCoordinator | null
}

function validMotionMs(value: number | undefined): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined
}

function resolveSnackbarMotion(...layers: Array<SnackbarMotion | undefined>): ResolvedSnackbarMotion {
  const resolved: ResolvedSnackbarMotion = {}
  for (const field of ['enter', 'exit', 'restack'] as const) {
    for (const layer of layers) {
      const value = validMotionMs(layer?.[field])
      if (value !== undefined) {
        resolved[field] = value
        break
      }
    }
  }
  return resolved
}

function normalizeDuration(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

function motionEqual(left: ResolvedSnackbarMotion, right: ResolvedSnackbarMotion) {
  return left.enter === right.enter && left.exit === right.exit && left.restack === right.restack
}

const EMPTY_SNAPSHOT: readonly SnackbarEntry[] = []

/**
 * One presentation coordinator per actual portal target. It owns ticket order,
 * sealed three-slot batches, FIFO pending admission, the single front countdown
 * and the retiring set whose owned exit animations must settle before release.
 */
class SnackbarCoordinator {
  readonly target: Element
  private listeners = new Set<() => void>()
  private entries = new Set<SnackbarEntry>()
  private batch: SnackbarEntry[] = []
  private pending: SnackbarEntry[] = []
  private retiring = new Set<SnackbarEntry>()
  private sealed = false
  private ticket = 0
  private snapshot: readonly SnackbarEntry[] = EMPTY_SNAPSHOT
  private runningEntry: SnackbarEntry | null = null
  private timerId: number | null = null
  private visibilityBound = false

  constructor(target: Element) {
    this.target = target
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot = () => this.snapshot

  register(spec: SnackbarEntrySpec): SnackbarEntry {
    const duration = normalizeDuration(spec.duration, SNACKBAR_DEFAULT_DURATION)
    const entry: SnackbarEntry = {
      key: Symbol('snackbar'),
      id: spec.id,
      owner: spec.owner,
      ticket: ++this.ticket,
      duration,
      motion: { ...spec.motion },
      open: true,
      admitted: false,
      pending: false,
      retiring: false,
      exitSettled: false,
      exitGeneration: 0,
      exitStarted: false,
      released: false,
      node: null,
      hovered: false,
      focusWithin: false,
      focusReturn: null,
      closeRequested: false,
      remaining: duration,
      timerStartedAt: null,
      requestClose: spec.requestClose,
      onReleased: spec.onReleased,
      coordinator: this,
    }
    this.entries.add(entry)
    this.admitOrQueue(entry)
    this.syncVisibilityListener()
    this.publish()
    this.syncTimer()
    return entry
  }

  syncEntry(entry: SnackbarEntry, nextOpen: boolean, duration: number, motion: ResolvedSnackbarMotion) {
    if (entry.coordinator !== this || entry.released) return
    const nextDuration = normalizeDuration(duration, SNACKBAR_DEFAULT_DURATION)
    let timerChanged = false

    if (entry.duration !== nextDuration) {
      entry.duration = nextDuration
      if (entry.open) {
        if (this.runningEntry === entry) this.pauseEntry(entry)
        entry.timerStartedAt = null
        entry.remaining = nextDuration
        entry.closeRequested = false
        timerChanged = true
      }
    }
    if (!motionEqual(entry.motion, motion)) entry.motion = { ...motion }

    if (entry.open === nextOpen) {
      if (timerChanged) this.syncTimer()
      return
    }

    if (nextOpen) {
      entry.open = true
      entry.closeRequested = false
      entry.remaining = entry.duration
      entry.timerStartedAt = null
      entry.exitGeneration += 1
      entry.exitStarted = false
      entry.exitSettled = false
      if (entry.retiring) {
        entry.retiring = false
        this.retiring.delete(entry)
        this.finalizeRetiringIfReady()
      }
      timerChanged = true
    } else {
      entry.open = false
      entry.closeRequested = false
      entry.exitGeneration += 1
      entry.exitStarted = false
      entry.exitSettled = false
      entry.timerStartedAt = null
      if (this.runningEntry === entry) this.pauseEntry(entry)
      this.restoreFocus(entry)
      if (entry.pending) {
        this.removePendingClosed(entry)
        return
      }
      if (entry.admitted) {
        this.sealed = true
        if (!entry.retiring) {
          entry.retiring = true
          this.retiring.add(entry)
        }
      }
      timerChanged = true
    }

    if (timerChanged) this.syncTimer()
  }

  setNode(entry: SnackbarEntry, node: HTMLElement | null) {
    if (entry.coordinator !== this || entry.released || entry.node === node) return
    entry.node = node
    this.publish()
  }

  notifyResize() {
    if (this.batch.length > 0) this.publish()
  }

  setHovered(entry: SnackbarEntry, hovered: boolean) {
    if (entry.coordinator !== this || entry.released || entry.hovered === hovered) return
    entry.hovered = hovered
    this.syncTimer()
  }

  setFocusWithin(entry: SnackbarEntry, focusWithin: boolean, previousFocus: HTMLElement | null = null) {
    if (entry.coordinator !== this || entry.released) return
    if (focusWithin && !entry.focusWithin) entry.focusReturn = previousFocus
    if (entry.focusWithin !== focusWithin) {
      entry.focusWithin = focusWithin
      this.syncTimer()
    }
  }

  sealFront(entry: SnackbarEntry) {
    if (entry.coordinator !== this || entry.released || !entry.open) return
    if (this.batch[0] === entry && !this.sealed) this.sealed = true
  }

  requestClose(entry: SnackbarEntry) {
    if (entry.coordinator !== this || entry.released || !entry.open || entry.closeRequested) return
    entry.closeRequested = true
    if (this.runningEntry === entry) this.pauseEntry(entry)
    entry.requestClose()
    this.syncTimer()
  }

  completeExit(entry: SnackbarEntry, generation: number) {
    if (entry.coordinator !== this || entry.released || entry.open) return
    if (entry.exitGeneration !== generation || !entry.retiring || !entry.admitted) return
    entry.exitSettled = true
    this.finalizeRetiringIfReady()
  }

  startExit(entry: SnackbarEntry, node: HTMLElement | null) {
    if (entry.coordinator !== this || entry.released || entry.open || !entry.admitted || entry.exitStarted) return
    entry.exitStarted = true
    const generation = entry.exitGeneration
    const isCurrent = () =>
      entry.coordinator === this && !entry.released && !entry.open && entry.exitGeneration === generation
    awaitOwnedExit(node, 'minis-snackbar-out', isCurrent, () => {
      if (isCurrent()) this.completeExit(entry, generation)
    })
  }

  removeEntries(entries: Iterable<SnackbarEntry>, notify = false) {
    const removeSet = new Set<SnackbarEntry>()
    for (const entry of entries) {
      if (entry.coordinator === this && !entry.released) removeSet.add(entry)
    }
    if (removeSet.size === 0) return

    let batchChanged = false
    const callbacks: Array<() => void> = []
    for (const entry of removeSet) {
      if (entry.pending) this.pending = this.pending.filter((item) => item !== entry)
      if (entry.admitted) {
        this.batch = this.batch.filter((item) => item !== entry)
        batchChanged = true
      }
      if (entry.retiring) this.retiring.delete(entry)
      if (this.runningEntry === entry) {
        entry.timerStartedAt = null
        this.runningEntry = null
        this.clearTimer()
      }
      entry.released = true
      entry.admitted = false
      entry.pending = false
      entry.retiring = false
      entry.coordinator = null
      this.entries.delete(entry)
      if (notify && entry.onReleased) callbacks.push(entry.onReleased)
    }

    if (batchChanged && this.batch.length === 0) {
      this.sealed = false
      if (this.pending.length > 0) this.admitFromPending()
    }
    this.syncVisibilityListener()
    this.publish()
    this.syncTimer()
    for (const callback of callbacks) callback()
  }

  private admitOrQueue(entry: SnackbarEntry) {
    if (this.batch.length === 0) {
      if (this.pending.length === 0) {
        this.batch = [entry]
        entry.admitted = true
        this.sealed = false
      } else {
        entry.pending = true
        this.pending.push(entry)
        this.admitFromPending()
      }
      return
    }
    if (!this.sealed && this.batch.length < SNACKBAR_VISIBLE && this.pending.length === 0) {
      this.batch.unshift(entry)
      entry.admitted = true
      if (this.batch.length >= SNACKBAR_VISIBLE) this.sealed = true
      return
    }
    entry.pending = true
    this.pending.push(entry)
  }

  private admitFromPending() {
    this.sealed = false
    const taken = this.pending.splice(0, SNACKBAR_VISIBLE)
    if (taken.length === 0) {
      this.batch = []
      return
    }
    this.batch = taken.toReversed()
    for (const entry of taken) {
      entry.pending = false
      entry.admitted = true
    }
    if (taken.length >= SNACKBAR_VISIBLE) this.sealed = true
  }

  private removePendingClosed(entry: SnackbarEntry) {
    this.pending = this.pending.filter((item) => item !== entry)
    entry.pending = false
    entry.admitted = false
    entry.released = true
    entry.coordinator = null
    this.entries.delete(entry)
    this.syncVisibilityListener()
    this.publish()
    this.syncTimer()
    entry.onReleased?.()
  }

  private finalizeRetiringIfReady() {
    if (this.retiring.size === 0) return
    for (const entry of this.retiring) {
      if (!entry.exitSettled) return
    }
    const retired = Array.from(this.retiring)
    this.retiring.clear()
    const callbacks: Array<() => void> = []
    for (const entry of retired) {
      entry.released = true
      entry.retiring = false
      entry.admitted = false
      entry.coordinator = null
      this.batch = this.batch.filter((item) => item !== entry)
      this.entries.delete(entry)
      if (this.runningEntry === entry) {
        this.runningEntry = null
        this.clearTimer()
      }
      if (entry.onReleased) callbacks.push(entry.onReleased)
    }
    if (this.batch.length === 0) {
      this.sealed = false
      if (this.pending.length > 0) this.admitFromPending()
    }
    this.syncVisibilityListener()
    this.publish()
    this.syncTimer()
    for (const callback of callbacks) callback()
  }

  private pauseEntry(entry: SnackbarEntry) {
    if (entry.timerStartedAt !== null) {
      const elapsed = Math.max(0, Date.now() - entry.timerStartedAt)
      entry.remaining = Math.max(0, entry.remaining - elapsed)
      entry.timerStartedAt = null
    }
    if (this.runningEntry === entry) {
      this.runningEntry = null
      this.clearTimer()
    }
  }

  private clearTimer() {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId)
      this.timerId = null
    }
  }

  private syncTimer() {
    const front = this.batch[0]
    const hidden = typeof document !== 'undefined' && document.hidden === true
    const active =
      front &&
      front.open &&
      !front.released &&
      !front.closeRequested &&
      front.duration > 0 &&
      !front.hovered &&
      !front.focusWithin &&
      !hidden
        ? front
        : null
    if (this.runningEntry && this.runningEntry !== active) this.pauseEntry(this.runningEntry)
    if (!active) return
    if (active.remaining <= 0) {
      this.requestClose(active)
      return
    }
    if (active.timerStartedAt === null) {
      active.timerStartedAt = Date.now()
      this.runningEntry = active
      this.timerId = window.setTimeout(() => this.handleTimer(active), active.remaining)
    }
  }

  private handleTimer = (entry: SnackbarEntry) => {
    this.timerId = null
    if (this.runningEntry !== entry) return
    if (entry.timerStartedAt !== null) {
      const elapsed = Math.max(0, Date.now() - entry.timerStartedAt)
      entry.remaining = Math.max(0, entry.remaining - elapsed)
      entry.timerStartedAt = null
    }
    this.runningEntry = null
    entry.remaining = 0
    if (entry.coordinator !== this || entry.released || !entry.open || entry.closeRequested) return
    this.requestClose(entry)
  }

  private restoreFocus(entry: SnackbarEntry) {
    const target = entry.focusReturn
    const wasFocusWithin = entry.focusWithin
    entry.focusReturn = null
    entry.focusWithin = false
    if (!wasFocusWithin || !target || !target.isConnected || typeof document === 'undefined') return
    const active = document.activeElement
    const root = entry.node
    if (active === null || active === document.body || (root && root.contains(active))) {
      target.focus()
    }
  }

  private handleVisibilityChange = () => {
    this.syncTimer()
  }

  private syncVisibilityListener() {
    if (typeof document === 'undefined') return
    const shouldBind = this.entries.size > 0
    if (shouldBind && !this.visibilityBound) {
      document.addEventListener('visibilitychange', this.handleVisibilityChange)
      this.visibilityBound = true
    } else if (!shouldBind && this.visibilityBound) {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange)
      this.visibilityBound = false
    }
  }

  private publish() {
    this.snapshot = this.batch.length > 0 ? [...this.batch] : EMPTY_SNAPSHOT
    for (const listener of this.listeners) listener()
  }
}

const coordinators = new WeakMap<Element, SnackbarCoordinator>()

function getSnackbarCoordinator(target: Element): SnackbarCoordinator {
  let coordinator = coordinators.get(target)
  if (!coordinator) {
    coordinator = new SnackbarCoordinator(target)
    coordinators.set(target, coordinator)
  }
  return coordinator
}

export { getSnackbarCoordinator, normalizeDuration, resolveSnackbarMotion, SNACKBAR_DEFAULT_DURATION }
export type { ResolvedSnackbarMotion, SnackbarCoordinator, SnackbarEntry }
