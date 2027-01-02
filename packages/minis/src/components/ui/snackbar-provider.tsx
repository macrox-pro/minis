import type { ReactNode } from 'react'
import {
  useCallback,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { SnackbarContext } from '../../hooks/use-snackbar'
import type { SnackbarOptions } from '../../hooks/use-snackbar'
import { DEFAULT_LABELS } from '../../lib/labels'
import {
  getSnackbarCoordinator,
  normalizeDuration,
  resolveSnackbarMotion,
  SNACKBAR_DEFAULT_DURATION,
} from '../../lib/snackbar-coordinator'
import type { ResolvedSnackbarMotion, SnackbarCoordinator, SnackbarEntry } from '../../lib/snackbar-coordinator'
import { usePortalTarget } from '../../primitives/portal'
import { Snackbar, SnackbarManagedContext } from './snackbar'

type SnackbarProviderProps = {
  children?: ReactNode
  duration?: number
  closeLabel?: string
  motion?: {
    enter?: number
    exit?: number
    restack?: number
  }
}

type SnackbarRecord = {
  id: string
  entry: SnackbarEntry | null
  open: boolean
  content: ReactNode
  before?: ReactNode
  action?: ReactNode
  duration: number
  closeLabel: string
  motion: ResolvedSnackbarMotion
}

type RecordStore = {
  getSnapshot: () => SnackbarRecord[]
  getServerSnapshot: () => SnackbarRecord[]
  subscribe: (listener: () => void) => () => void
  set: (updater: (current: SnackbarRecord[]) => SnackbarRecord[]) => void
}

function createRecordStore(): RecordStore {
  let snapshot: SnackbarRecord[] = []
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    set: (updater) => {
      const next = updater(snapshot)
      if (next === snapshot) return
      snapshot = next
      for (const listener of listeners) listener()
    },
  }
}

/**
 * Owns provider-scoped Snackbar commands and declarative Snackbar instances.
 * Presentation, admission and exit lifetime stay coordinated per actual portal
 * target across nested providers and standalone Snackbar mounts.
 */
function SnackbarProvider({ children, duration, closeLabel, motion }: SnackbarProviderProps) {
  const portalTarget = usePortalTarget()
  const idPrefix = useId()
  const counterRef = useRef(0)
  const ownerRef = useRef<object>({})
  const [store] = useState(createRecordStore)
  const records = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)
  const targetRef = useRef(portalTarget)
  const settingsRef = useRef({ duration, closeLabel, motion })
  const disposedRef = useRef(false)

  // StrictMode replays layout effect cleanup+setup on mount, and child layout
  // effects run before the provider's layout setup. Insertion cleanup runs on
  // a real unmount only, so this flag disposes synchronously without blocking
  // legitimate child layout adds during the replay.
  useInsertionEffect(() => {
    disposedRef.current = false
    return () => {
      disposedRef.current = true
    }
  }, [])

  useLayoutEffect(() => {
    targetRef.current = portalTarget
    settingsRef.current = { duration, closeLabel, motion }
  })

  const closeRecord = useCallback(
    (id: string) => {
      store.set((current) => {
        let changed = false
        const next = current.map((record) => {
          if (record.id !== id || !record.open) return record
          changed = true
          return { ...record, open: false }
        })
        return changed ? next : current
      })
    },
    [store],
  )

  const releaseRecord = useCallback(
    (id: string) => {
      store.set((current) => {
        const next = current.filter((record) => record.id !== id)
        return next.length === current.length ? current : next
      })
    },
    [store],
  )

  const registerEntry = useCallback(
    (coordinator: SnackbarCoordinator, record: SnackbarRecord): SnackbarEntry =>
      coordinator.register({
        id: record.id,
        owner: ownerRef.current,
        duration: record.duration,
        motion: record.motion,
        requestClose: () => closeRecord(record.id),
        onReleased: () => releaseRecord(record.id),
      }),
    [closeRecord, releaseRecord],
  )

  const add = useCallback(
    (options: SnackbarOptions): string => {
      counterRef.current += 1
      const id = `${idPrefix}-${counterRef.current}`
      if (disposedRef.current) return id
      const settings = settingsRef.current
      const providerDuration = normalizeDuration(settings.duration, SNACKBAR_DEFAULT_DURATION)
      const resolvedDuration = normalizeDuration(options.duration, providerDuration)
      const resolvedLabel = options.closeLabel ?? settings.closeLabel ?? DEFAULT_LABELS.close
      const resolvedMotion = resolveSnackbarMotion(options.motion, settings.motion)
      const target = targetRef.current
      const coordinator = target ? getSnackbarCoordinator(target) : null
      const baseRecord: SnackbarRecord = {
        id,
        entry: null,
        open: true,
        content: options.content,
        before: options.before,
        action: options.action,
        duration: resolvedDuration,
        closeLabel: resolvedLabel,
        motion: resolvedMotion,
      }
      const record = coordinator ? { ...baseRecord, entry: registerEntry(coordinator, baseRecord) } : baseRecord
      store.set((current) => [...current, record])
      return id
    },
    [idPrefix, registerEntry, store],
  )

  const dismiss = useCallback(
    (id: string) => {
      if (disposedRef.current) return
      closeRecord(id)
    },
    [closeRecord],
  )

  const clear = useCallback(() => {
    if (disposedRef.current) return
    store.set((current) => {
      let changed = false
      const next = current.map((record) => {
        if (!record.open) return record
        changed = true
        return { ...record, open: false }
      })
      return changed ? next : current
    })
  }, [store])

  const controller = useMemo(() => ({ add, dismiss, clear }), [add, dismiss, clear])

  // Reconcile records that predate a target or moved with the portal target.
  // Stale entries unregister before replacement entries allocate new tickets.
  useLayoutEffect(() => {
    const coordinator = portalTarget ? getSnackbarCoordinator(portalTarget) : null
    const staleEntries: SnackbarEntry[] = []
    const kept: SnackbarRecord[] = []
    let changed = false

    for (const record of records) {
      const activeEntry = record.entry !== null && !record.entry.released && record.entry.coordinator === coordinator
      if (activeEntry) {
        kept.push(record)
        continue
      }
      if (record.entry && !record.entry.released) staleEntries.push(record.entry)
      if (!coordinator) {
        if (record.entry !== null) {
          changed = true
          kept.push({ ...record, entry: null })
        } else if (record.open) {
          kept.push(record)
        } else {
          changed = true
        }
        continue
      }
      if (record.open) {
        changed = true
        kept.push({ ...record, entry: null })
      } else {
        changed = true
      }
    }

    if (staleEntries.length > 0) {
      const grouped = new Map<SnackbarCoordinator, SnackbarEntry[]>()
      for (const entry of staleEntries) {
        const entryCoordinator = entry.coordinator
        if (!entryCoordinator) continue
        const list = grouped.get(entryCoordinator)
        if (list) list.push(entry)
        else grouped.set(entryCoordinator, [entry])
      }
      for (const [entryCoordinator, entries] of grouped) entryCoordinator.removeEntries(entries, false)
    }

    if (!changed) return
    const nextRecords =
      coordinator === null
        ? kept
        : kept.map((record) =>
            record.entry === null && record.open ? { ...record, entry: registerEntry(coordinator, record) } : record,
          )
    store.set(() => nextRecords)
  }, [portalTarget, records, registerEntry, store])

  // Owner unmount force-releases its own entries and clears its timers and
  // listeners atomically per target.
  useLayoutEffect(
    () => () => {
      const grouped = new Map<SnackbarCoordinator, SnackbarEntry[]>()
      for (const record of store.getSnapshot()) {
        const entry = record.entry
        if (!entry || entry.released || !entry.coordinator) continue
        const list = grouped.get(entry.coordinator)
        if (list) list.push(entry)
        else grouped.set(entry.coordinator, [entry])
      }
      for (const [entryCoordinator, entries] of grouped) entryCoordinator.removeEntries(entries, false)
    },
    [store],
  )

  return (
    <SnackbarContext value={controller}>
      {children}
      {records.map((record) => (
        <SnackbarManagedContext key={record.id} value={record.entry}>
          <Snackbar
            open={record.open}
            duration={record.duration}
            closeLabel={record.closeLabel}
            motion={record.motion}
            before={record.before}
            action={record.action}
          >
            {record.content}
          </Snackbar>
        </SnackbarManagedContext>
      ))}
    </SnackbarContext>
  )
}

export { SnackbarProvider }
export type { SnackbarProviderProps }
export type { SnackbarOptions } from '../../hooks/use-snackbar'
