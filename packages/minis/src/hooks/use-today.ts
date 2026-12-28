import { useMemo, useSyncExternalStore } from 'react'

import { dateFromKey, dayKey, startOfDay } from '../lib/calendar-date'

type DayListener = () => void

// One shared live-day store per module: a single local-midnight timer and
// visibility/focus listeners serve every mounted live subscriber, and the
// last unsubscribe disarms everything. Subscriptions never run on the server.
const dayListeners = new Set<DayListener>()
let midnightTimer: ReturnType<typeof setTimeout> | null = null

/**
 * The next local midnight built from the Y-M-D triple, never `now + 24h`: a
 * DST day can be 23 or 25 hours long, while the constructed date is always
 * the next local midnight.
 */
function scheduleMidnight() {
  const now = new Date()
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  midnightTimer = setTimeout(
    () => {
      midnightTimer = null
      scheduleMidnight()
      notifyDayListeners()
    },
    Math.max(0, next.getTime() - now.getTime()),
  )
}

function disarmMidnight() {
  if (midnightTimer != null) {
    clearTimeout(midnightTimer)
    midnightTimer = null
  }
}

function notifyDayListeners() {
  for (const listener of dayListeners) listener()
}

// A background tab can drop or delay timers across a midnight, so returning
// to the page recomputes the day and re-arms the timer from the current now.
function refreshLiveDay() {
  disarmMidnight()
  scheduleMidnight()
  notifyDayListeners()
}

function handleVisibilityChange() {
  if (document.visibilityState === 'visible') refreshLiveDay()
}

function subscribeLiveDay(listener: DayListener): () => void {
  dayListeners.add(listener)
  if (dayListeners.size === 1) {
    scheduleMidnight()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', refreshLiveDay)
  }
  return () => {
    dayListeners.delete(listener)
    if (dayListeners.size === 0) {
      disarmMidnight()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', refreshLiveDay)
    }
  }
}

/** Stable per-day snapshot string for the client; re-read only on notifications. */
function getLiveDayKey(): string {
  return dayKey(new Date())
}

/** The server and hydration snapshot: no fabricated day, just "not today yet". */
function getServerDayKey(): string | null {
  return null
}

/** The fixed-prop subscription: nothing to observe, so nothing is set up. */
function subscribeNoop(): () => void {
  return () => undefined
}

/**
 * The day components treat as today: the fixed `today` prop normalized to
 * local midnight when given (with no timer or listener set up), otherwise the
 * live current local day. The live day is `null` during server render and the
 * client hydration render — the store snapshot intentionally differs there —
 * so components render no today marker until the client resolves the real
 * day. It then stays current across local midnight and page re-focus.
 */
function useToday(today?: Date): Date | null {
  const subscribe = today == null ? subscribeLiveDay : subscribeNoop
  const liveKey = useSyncExternalStore(subscribe, getLiveDayKey, getServerDayKey)
  const live = useMemo(() => (liveKey == null ? null : dateFromKey(liveKey)), [liveKey])
  return today == null ? live : startOfDay(today)
}

export { useToday }
